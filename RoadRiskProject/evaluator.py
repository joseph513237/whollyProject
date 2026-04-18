# evaluator.py
# -*- coding: utf-8 -*-
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix
from config import RISK_NAMES

try:
    import shap

    SHAP_AVAILABLE = True
except ImportError:
    SHAP_AVAILABLE = False


class ModelEvaluator:
    @staticmethod
    def plot_confusion_matrix(y_true, y_pred):
        cm = confusion_matrix(y_true, y_pred)
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                    xticklabels=RISK_NAMES, yticklabels=RISK_NAMES)
        plt.title('混淆矩阵')
        plt.ylabel('真实标签')
        plt.xlabel('预测标签')
        plt.tight_layout()
        plt.savefig('confusion_matrix.png')
        print("✓ 混淆矩阵已保存为 confusion_matrix.png")

    @staticmethod
    def print_report(y_true, y_pred):
        print("\n📝 详细分类报告:")
        print(classification_report(y_true, y_pred, target_names=RISK_NAMES))

    @staticmethod
    def plot_feature_importance(model, feature_names):
        if not hasattr(model, 'feature_importances_'):
            return

        importances = model.feature_importances_
        indices = np.argsort(importances)[::-1][:20]  # Top 20

        plt.figure(figsize=(10, 8))
        plt.title("特征重要性 (Top 20)")
        plt.barh(range(len(indices)), importances[indices], align="center")
        plt.yticks(range(len(indices)), [feature_names[i] for i in indices])
        plt.gca().invert_yaxis()
        plt.tight_layout()
        plt.savefig('feature_importance.png')
        print("✓ 特征重要性图已保存为 feature_importance.png")

    @staticmethod
    def run_shap_analysis(model, X_sample):
        if not SHAP_AVAILABLE:
            print("⚠️ SHAP库未安装，跳过SHAP分析")
            return

        print("🔍 正在进行SHAP可解释性分析...")
        try:
            explainer = shap.TreeExplainer(model)
            # 取少量样本加速
            sample = X_sample[:100]
            shap_values = explainer.shap_values(sample)

            plt.figure()
            shap.summary_plot(shap_values, sample, show=False)
            plt.savefig('shap_summary.png', bbox_inches='tight')
            print("✓ SHAP摘要图已保存为 shap_summary.png")
        except Exception as e:
            print(f"SHAP分析出错: {e}")