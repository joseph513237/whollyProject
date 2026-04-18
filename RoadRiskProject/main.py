# main.py
# -*- coding: utf-8 -*-
import argparse
import sys
import subprocess
from sklearn.model_selection import train_test_split
import joblib
import pandas as pd  # 数据处理必备

# 导入自定义模块
from data_loader import DataLoader
from feature_engineer import FeatureEngineer
from model_trainer import ModelTrainer
from visualizer import RiskVisualizer


def detect_gpu():
    """检测 GPU 是否可用"""
    print("🔍 检测系统硬件环境...")
    has_gpu = False
    try:
        subprocess.run(['nvidia-smi'], capture_output=True, check=True)
        print("✅ 发现 NVIDIA GPU")
        has_gpu = True
    except:
        try:
            import torch
            if torch.cuda.is_available():
                print(f"✅ 发现 GPU (PyTorch检测): {torch.cuda.get_device_name(0)}")
                has_gpu = True
        except:
            pass

    if not has_gpu:
        print("⚠️ 未检测到 GPU，将使用 CPU 训练")
    return has_gpu


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fast", action="store_true", help="快速测试模式 (减少搜索次数)")
    parser.add_argument("--data", type=str, default="resolution.csv", help="数据路径")
    args = parser.parse_args()

    print("=" * 60)
    print("🚦 道路风险预测系统 (XGBoost 最终版)")
    print("=" * 60)

    # 1. 硬件检测
    use_gpu = detect_gpu()

    # 2. 加载数据
    loader = DataLoader(args.data)
    try:
        df = loader.load_data()
    except Exception as e:
        print(f"❌ 错误: {e}")
        return

    # 3. 特征工程
    engineer = FeatureEngineer()
    X = engineer.create_features(df)
    y = df['target']
    feature_names = X.columns.tolist()  # 保存列名用于画图

    # 4. 划分数据
    print("⚖️ 划分训练集与测试集...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # 5. 应用自定义权重
    print("⚖️ 应用自定义样本权重 (Balance Recall & Precision)...")
    # 策略：重伤权重加倍，轻伤微调
    weight_map = {0: 1.0, 1: 1.5, 2: 2.0}
    sample_weights = y_train.map(weight_map).values
    print(f"   - 权重策略: {weight_map}")

    # 6. 标准化
    X_train_scaled = engineer.fit_transform(X_train)
    X_test_scaled = engineer.transform(X_test)

    # 7. 模型训练 (只训练 XGBoost)
    trainer = ModelTrainer(use_gpu=use_gpu)
    model = trainer.train(X_train_scaled, y_train, sample_weights, fast_mode=args.fast)

    # 8. 评估与保存
    trainer.evaluate(X_test_scaled, y_test)
    trainer.save()

    # 保存特征工程器 (这一步很重要，app.py要用)
    joblib.dump(engineer, 'feature_engineer.pkl')
    print("💾 特征工程器已保存: feature_engineer.pkl")

    # 9. 可视化展示
    print("\n🎨 正在生成展示素材 (./plots)...")
    viz = RiskVisualizer()

    # 生成预测结果用于混淆矩阵
    y_pred = model.predict(X_test_scaled)

    # 图1-4: 基础评估图
    viz.plot_confusion_matrix_heatmap(y_test, y_pred)
    viz.plot_roc_curve_severe(model, X_test_scaled, y_test)
    viz.plot_feature_importance(model, feature_names)
    viz.plot_risk_by_hour(df)

    # 图5: SHAP解释 (修改：现在无论是否快速模式都运行)
    # 因为 visualizer.py 里只采样了 100 条数据，计算很快，可以开启
    print("🔍 进行SHAP可解释性分析...")
    viz.plot_shap_summary(model, X_test_scaled, feature_names)

    print("🎨 生成高级数据洞察图表...")

    # 准备画图数据
    df_plot = df.copy()
    # 确保 target 是数字 (以防万一)
    df_plot['target'] = pd.to_numeric(df_plot['target'], errors='coerce')

    # 图6: 时空热力图
    if hasattr(viz, 'plot_time_heatmap'):
        viz.plot_time_heatmap(df_plot)
    else:
        print("⚠️ visualizer.py 中缺少 plot_time_heatmap 方法")

    # 图7: 危险叠加分析
    if hasattr(viz, 'plot_deadly_combo'):
        viz.plot_deadly_combo(df_plot)
    else:
        print("⚠️ visualizer.py 中缺少 plot_deadly_combo 方法")

    # 图8: 相关性矩阵
    if hasattr(viz, 'plot_correlation_matrix'):
        viz.plot_correlation_matrix(X_train_scaled)
    else:
        print("⚠️ visualizer.py 中缺少 plot_correlation_matrix 方法")

    print("\n✅ 所有图表生成尝试完毕！请查看 ./plots 文件夹")


if __name__ == "__main__":
    main()