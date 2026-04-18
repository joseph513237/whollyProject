# visualizer.py
# -*- coding: utf-8 -*-
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix, roc_curve, auc
from sklearn.preprocessing import label_binarize
import shap
import os

# 设置通用中文字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei', 'Arial Unicode MS', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False


class RiskVisualizer:
    def __init__(self, output_dir='./plots'):
        if not os.path.exists(output_dir):
            os.makedirs(output_dir)
        self.output_dir = output_dir
        self.risk_names = ['无受伤', '轻伤', '重伤/死亡']

    def plot_confusion_matrix_heatmap(self, y_true, y_pred):
        """图1：混淆矩阵热力图"""
        cm = confusion_matrix(y_true, y_pred)
        cm_pct = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
        plt.figure(figsize=(9, 7))
        sns.heatmap(cm_pct, annot=True, fmt='.1%', cmap='Blues',
                    xticklabels=self.risk_names, yticklabels=self.risk_names)
        plt.title('模型预测准确度 (Recall优先)')
        plt.ylabel('真实情况')
        plt.xlabel('模型预测')
        plt.tight_layout()
        plt.savefig(f'{self.output_dir}/1_confusion_matrix.png', dpi=300)
        print("📊 [图表1] 混淆矩阵已保存")

    def plot_roc_curve_severe(self, model, X_test, y_test):
        """图2：重伤类别 ROC 曲线"""
        try:
            y_score = model.predict_proba(X_test)
            y_test_bin = label_binarize(y_test, classes=[0, 1, 2])
            fpr, tpr, _ = roc_curve(y_test_bin[:, 2], y_score[:, 2])
            roc_auc = auc(fpr, tpr)
            plt.figure(figsize=(8, 6))
            plt.plot(fpr, tpr, color='#d62728', lw=2, label=f'重伤/死亡 AUC = {roc_auc:.2f}')
            plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
            plt.xlim([0.0, 1.0])
            plt.ylim([0.0, 1.05])
            plt.xlabel('误报率 (False Positive Rate)')
            plt.ylabel('召回率 (True Positive Rate)')
            plt.title('重伤事故检测能力 (ROC曲线)')
            plt.legend(loc="lower right")
            plt.grid(alpha=0.3)
            plt.savefig(f'{self.output_dir}/2_roc_curve_severe.png', dpi=300)
            print("📊 [图表2] ROC曲线已保存")
        except Exception as e:
            print(f"⚠️ ROC绘制失败: {e}")

    def plot_feature_importance(self, model, feature_names):
        """图3：特征重要性"""
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
            indices = np.argsort(importances)[::-1][:15]
            plt.figure(figsize=(10, 8))
            sns.barplot(x=importances[indices], y=[feature_names[i] for i in indices], palette='viridis')
            plt.title('影响事故严重程度的关键因素 (Top 15)')
            plt.xlabel('重要性权重')
            plt.tight_layout()
            plt.savefig(f'{self.output_dir}/3_feature_importance.png', dpi=300)
            print("📊 [图表3] 特征重要性已保存")

    def plot_risk_by_hour(self, df):
        """图4：分时段风险分析"""
        if 'hour' not in df.columns or 'target' not in df.columns: return
        stats = df.groupby('hour')['target'].apply(lambda x: (x == 2).mean()).reset_index()
        time_labels = {1: '深夜/黎明', 2: '上午', 3: '下午', 4: '晚上'}
        stats['time_desc'] = stats['hour'].map(time_labels)
        plt.figure(figsize=(9, 6))
        sns.barplot(x='time_desc', y='target', data=stats, palette='Oranges')
        plt.title('不同时段的重伤事故发生率')
        plt.xlabel('时段')
        plt.ylabel('重伤/死亡 占比')
        plt.grid(axis='y', alpha=0.3)
        plt.tight_layout()
        plt.savefig(f'{self.output_dir}/4_hourly_risk.png', dpi=300)
        print("📊 [图表4] 时段风险图已保存")

    # === 🚨 修复重点在这里 ===
    def plot_shap_summary(self, model, X_test, feature_names):
        """图5：SHAP分析 (增强兼容性版)"""
        try:
            print("⏳ 正在计算SHAP值 (采样100条)...")
            X_sample = X_test[:3200]
            explainer = shap.TreeExplainer(model)
            shap_values = explainer.shap_values(X_sample)

            # === 自动诊断数据结构 ===
            target_shap_values = None

            # 情况A: list类型 (旧版行为) -> [class0, class1, class2]
            if isinstance(shap_values, list):
                # print(f"DEBUG: SHAP返回类型为 List, 长度: {len(shap_values)}")
                target_shap_values = shap_values[2]  # 取重伤类别

            # 情况B: numpy array类型 (新版行为) -> shape (samples, features, classes)
            elif isinstance(shap_values, np.ndarray):
                # print(f"DEBUG: SHAP返回类型为 Array, Shape: {shap_values.shape}")
                if len(shap_values.shape) == 3:
                    # 三维数组：(样本数, 特征数, 类别数) -> 取最后一个维度
                    target_shap_values = shap_values[:, :, 2]
                elif len(shap_values.shape) == 2:
                    # 二维数组：可能是二分类只返回了一类，直接用
                    target_shap_values = shap_values

            # 绘图
            if target_shap_values is not None:
                plt.figure()
                shap.summary_plot(target_shap_values, X_sample, feature_names=feature_names, show=False)
                plt.title('SHAP特征影响分析 (针对重伤类别)')
                plt.tight_layout()
                plt.savefig(f'{self.output_dir}/5_shap_summary.png', dpi=300)
                print("📊 [图表5] SHAP分析图已保存")
            else:
                print("⚠️ SHAP数据结构解析失败，跳过绘图")

        except Exception as e:
            print(f"⚠️ SHAP分析跳过: {e}")
            import traceback
            # traceback.print_exc() # 如果需要详细报错可以解开

    def plot_time_heatmap(self, df):
        """图6：时空风险热力图"""
        if 'day_week' not in df.columns or 'hour' not in df.columns or 'target' not in df.columns: return
        pivot = df.pivot_table(index='day_week', columns='hour', values='target', aggfunc=lambda x: (x == 2).mean())
        days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        hours = ['深夜', '上午', '下午', '晚上']
        plt.figure(figsize=(10, 6))
        sns.heatmap(pivot, cmap='Reds', annot=True, fmt='.1%', xticklabels=hours, yticklabels=days)
        plt.title('【时空热力】各时段重伤事故发生率分布')
        plt.xlabel('发生时段')
        plt.ylabel('星期')
        plt.tight_layout()
        plt.savefig(f'{self.output_dir}/6_time_heatmap.png', dpi=300)
        print("📊 [图表6] 时空热力图已保存")

    def plot_deadly_combo(self, df):
        """图7：危险叠加分析"""
        if 'alcohol' not in df.columns or 'speedrel' not in df.columns: return

        def get_label(row):
            is_drunk = str(row['alcohol']) == '1'
            is_fast = str(row['speedrel']) == '1'
            if is_drunk and is_fast: return '酒驾+超速 (双重作死)'
            if is_drunk: return '仅酒驾'
            if is_fast: return '仅超速'
            return '正常驾驶'

        plot_df = df.copy()
        plot_df['behavior'] = plot_df.apply(get_label, axis=1)
        stats = plot_df.groupby('behavior')['target'].apply(lambda x: (x == 2).mean()).reset_index().sort_values(
            'target', ascending=False)
        plt.figure(figsize=(10, 6))
        barplot = sns.barplot(x='behavior', y='target', data=stats, palette='Reds_r')
        plt.title('【危险叠加】不同驾驶行为下的重伤率对比')
        plt.ylabel('重伤/死亡 概率')
        plt.grid(axis='y', alpha=0.3)
        for i, p in enumerate(barplot.patches):
            height = p.get_height()
            barplot.text(p.get_x() + p.get_width() / 2., height, f'{height:.1%}', ha="center", va="bottom")
        plt.tight_layout()
        plt.savefig(f'{self.output_dir}/7_deadly_combo.png', dpi=300)
        print("📊 [图表7] 危险叠加图已保存")

    def plot_correlation_matrix(self, X_encoded):
        """图8：特征相关性矩阵"""
        corr = X_encoded.corr()
        plt.figure(figsize=(12, 10))
        mask = np.triu(np.ones_like(corr, dtype=bool))
        sns.heatmap(corr, mask=mask, cmap='coolwarm', center=0, square=True, linewidths=.5, cbar_kws={"shrink": .5})
        plt.title('特征相关性分析 (Correlation Matrix)')
        plt.tight_layout()
        plt.savefig(f'{self.output_dir}/8_correlation.png', dpi=300)
        print("📊 [图表8] 相关性矩阵已保存")