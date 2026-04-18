# app.py
# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import numpy as np

# 导入自定义类 (必须导入，否则 joblib 无法加载 feature_engineer.pkl)
from feature_engineer import FeatureEngineer
from config import RISK_NAMES

app = Flask(__name__)
# 允许跨域请求，这样你的前端 (Vue/React/HTML) 才能访问
CORS(app)

# --- 1. 全局加载模型和工具 ---
print("⏳ 正在加载模型服务...")
try:
    # 加载训练好的 XGBoost 模型
    model = joblib.load('final_xgb_model.pkl')
    # 加载特征工程器 (包含 Scaler 和 create_features 逻辑)
    engineer = joblib.load('feature_engineer.pkl')
    print("✅ 模型服务加载成功！")
except Exception as e:
    print(f"❌ 加载失败: {e}")
    print("请确保先运行 python main.py 生成 .pkl 文件")


# --- 2. 定义预测接口 ---
@app.route('/predict', methods=['POST'])
def predict():
    try:
        # 获取前端发送的 JSON 数据
        data = request.get_json()
        print(f"📥 收到请求数据: {data}")

        # 将 JSON 转换为 DataFrame (因为 engineer 需要 DataFrame 输入)
        # 这里的 key (如 'age', 'hour') 需要和前端传来的字段名一致
        input_df = pd.DataFrame([data])

        # --- 数据预处理流程 ---
        # 1. 特征构造 (清洗、白名单筛选、衍生特征)
        # 注意：engineer.create_features 会自动处理 'high_risk_time' 等逻辑
        X_raw = engineer.create_features(input_df)

        # 2. 标准化 (使用训练时的 Scaler)
        X_scaled = engineer.transform(X_raw)

        # --- 模型预测 ---
        # 预测类别 (0, 1, 2)
        prediction = model.predict(X_scaled)[0]
        # 预测概率 (例如 [0.8, 0.15, 0.05])
        probabilities = model.predict_proba(X_scaled)[0]

        # 映射结果
        risk_level = int(prediction)  # 转为 Python int
        risk_name = RISK_NAMES[risk_level]

        # 找出最大概率值作为置信度
        confidence = float(np.max(probabilities))

        # 构建返回结果
        result = {
            "code": 200,
            "msg": "success",
            "data": {
                "risk_level": risk_level,  # 0/1/2
                "risk_name": risk_name,  # 无受伤/轻伤/重伤
                "confidence": confidence,  # 置信度 (0-1)
                "probs": {  # 各类别详细概率
                    "no_injury": float(probabilities[0]),
                    "minor": float(probabilities[1]),
                    "severe": float(probabilities[2])
                }
            }
        }
        print(f"📤 返回预测结果: {risk_name} (置信度: {confidence:.2f})")
        return jsonify(result)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"code": 500, "msg": str(e)}), 500


# --- 3. 健康检查接口 (测试用) ---
@app.route('/', methods=['GET'])
def health_check():
    return "🚀 Road Risk Prediction API is Running!"


if __name__ == '__main__':
    # 启动服务，默认端口 5000
    app.run(host='0.0.0.0', port=5001, debug=True)