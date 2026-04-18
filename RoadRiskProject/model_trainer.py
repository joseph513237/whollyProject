# model_trainer.py
# -*- coding: utf-8 -*-
import joblib
import numpy as np
from sklearn.model_selection import RandomizedSearchCV
from sklearn.metrics import classification_report, accuracy_score, f1_score
from xgboost import XGBClassifier
from config import RISK_NAMES


class ModelTrainer:
    def __init__(self, use_gpu=False):
        """
        use_gpu: Boolean, 是否使用 GPU 加速
        """
        self.use_gpu = use_gpu
        self.model = None
        self.best_params = None

    def train(self, X_train, y_train, sample_weights, fast_mode=False):
        """训练 XGBoost 模型"""
        print(f"\n🚀 开始训练 XGBoost 模型...")

        # 1. 自动配置 GPU/CPU 参数
        tree_method = "gpu_hist" if self.use_gpu else "hist"
        if self.use_gpu:
            print(f"   Using GPU acceleration: {tree_method}")

        clf = XGBClassifier(
            objective="multi:softmax",
            num_class=3,
            tree_method=tree_method,
            max_delta_step=1,  # 关键参数：帮助不平衡数据收敛
            n_jobs=-1,  # 模型内部并行
            random_state=42
        )

        # 2. 定义搜索空间 (本次修改重点：增强了 Fast Mode)
        if fast_mode:
            print("⚡ 快速模式 (增强版)：已增加搜索深度...")
            param_dist = {
                # 增加了 300, 400，让模型能学得更深
                "n_estimators": [100, 200, 300, 400],
                # 增加了 8，允许捕捉更复杂的特征
                "max_depth": [4, 6, 8],
                # 增加了 0.03，提供更细腻的学习步长
                "learning_rate": [0.03, 0.05, 0.1],
                # 加入简单的正则化，防止过拟合
                "min_child_weight": [1, 3],
                "colsample_bytree": [0.8, 1.0]
            }
            # 搜索次数从 5 增加到 12，覆盖更多组合
            n_iter = 12
        else:
            # 正常模式 (保持高精度)
            param_dist = {
                "n_estimators": [200, 300, 500, 800],
                "max_depth": [4, 6, 8, 10],
                "learning_rate": [0.01, 0.03, 0.05, 0.1],
                "min_child_weight": [1, 3, 5, 7],
                "gamma": [0, 0.5, 1.0, 1.5],  # 增加保守度，减少误报
                "colsample_bytree": [0.6, 0.8, 1.0],
                "subsample": [0.7, 0.8, 1.0],
                "reg_lambda": [1, 5, 10]
            }
            # 正常模式搜 20-30 次
            n_iter = 25

        # 3. 处理 GPU 搜索时的进程冲突问题
        # 如果用 GPU，搜索本身只能单进程 (n_jobs=1)，因为 GPU 内部已经是并行的
        search_n_jobs = 1 if self.use_gpu else -1

        print(f"🔍 正在进行随机参数搜索 ({n_iter} 次迭代)...")
        search = RandomizedSearchCV(
            clf,
            param_dist,
            n_iter=n_iter,
            cv=3,
            scoring="f1_weighted",
            n_jobs=search_n_jobs,
            verbose=1
        )

        # 4. 训练 (传入样本权重)
        search.fit(X_train, y_train, sample_weight=sample_weights)

        self.model = search.best_estimator_
        self.best_params = search.best_params_

        print(f"✅ XGBoost 最佳参数: {self.best_params}")
        return self.model

    def evaluate(self, X_test, y_test):
        if not self.model: return

        print(f"\n📊 --- XGBoost 最终评估报告 ---")
        y_pred = self.model.predict(X_test)

        acc = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred, average='weighted')

        print(f"准确率 (Accuracy): {acc:.4f}")
        print(f"F1 分数 (Weighted): {f1:.4f}")
        print("\n详细分类报告:")
        print(classification_report(y_test, y_pred, target_names=RISK_NAMES))

    def save(self, filename='final_xgb_model.pkl'):
        joblib.dump(self.model, filename)
        print(f"💾 模型已保存: {filename}")