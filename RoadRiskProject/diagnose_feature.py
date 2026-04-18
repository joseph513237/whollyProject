# diagnose_feature.py
# -*- coding: utf-8 -*-
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
from data_loader import DataLoader
from config import RISK_NAMES

# 设置绘图字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'Arial Unicode MS', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False


def diagnose(feature_name='VPROFILE'):
    print(f"🕵️‍♂️ 正在侦查特征: {feature_name} ...")

    # 1. 加载数据
    loader = DataLoader()
    try:
        df = loader.load_data()
    except Exception as e:
        print(f"❌ 数据加载失败: {e}")
        return

    # 检查特征是否存在
    # 注意：data_loader 可能会重命名列，我们需要确认现在的列名
    # 如果你在 config.py 里把 VPROFILE 映射成了其他名字（如 road_profile），请修改这里
    if feature_name not in df.columns:
        print(f"⚠️ 警告: 数据中找不到列 '{feature_name}'")
        print(f"现有列名: {list(df.columns)}")
        return

    # 2. 基础体检 (基数检查)
    unique_count = df[feature_name].nunique()
    total_count = len(df)
    print(f"\n📊 [基础体检]")
    print(f" - 总样本数: {total_count}")
    print(f" - 唯一值数量 (Cardinality): {unique_count}")

    if unique_count > total_count * 0.9:
        print("🚨 警报: 这个特征几乎每个样本都不一样，它很可能是 ID 列！必须删除！")
        return

    # 3. 泄露检测 (Leakage Detection)
    # 看看是不是某些特定的 VPROFILE 值，导致了 100% 的重伤？
    print(f"\n🔍 [泄露检测] 查看 '{feature_name}' 各个取值的目标分布:")

    # 交叉表：行是特征值，列是风险等级 (normalize='index' 表示按行计算百分比)
    crosstab = pd.crosstab(df[feature_name], df['target'], normalize='index')

    # 打印前 20 个分布情况
    print(crosstab.head(20))

    # 自动寻找“作弊值”
    suspicious_values = crosstab[crosstab[2] > 0.9]  # 找重伤率超过 90% 的特征值
    if not suspicious_values.empty:
        print(f"\n🚨 发现严重可疑值！以下 {feature_name} 取值几乎必然导致重伤 (Potential Leakage):")
        print(suspicious_values)
    else:
        print("\n✅ 未发现单一取值导致 90% 以上重伤的情况。")

    # 4. 可视化证据
    plt.figure(figsize=(12, 6))

    # 如果取值太多，只取 Top 20 常见的
    top_values = df[feature_name].value_counts().head(20).index
    plot_data = df[df[feature_name].isin(top_values)]

    sns.countplot(x=feature_name, hue='target', data=plot_data, palette='viridis')
    plt.title(f'{feature_name} 与 事故严重程度 的关系 (Top 20 常见值)')
    plt.xlabel(feature_name)
    plt.ylabel('样本数量')
    plt.legend(title='严重程度', labels=RISK_NAMES)
    plt.xticks(rotation=45)
    plt.tight_layout()

    filename = f'diagnose_{feature_name}.png'
    plt.savefig(filename, dpi=300)
    print(f"\n🖼️ 诊断图表已保存为: {filename}")
    print("请打开图片，观察某个柱子是否只有一种颜色（如果是，那就是泄露）。")


if __name__ == "__main__":
    # 你可以在这里改名字，诊断任何你怀疑的列
    diagnose('VPROFILE')