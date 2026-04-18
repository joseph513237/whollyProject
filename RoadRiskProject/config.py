# config.py
# -*- coding: utf-8 -*-

# 严格对齐你提供的数据字典
COLUMN_MAPPING = {
    # --- 目标变量 ---
    'target': ['.INJ_SEV'], # 仍然假设 1,2,3 代表严重程度

    # --- 1. 车辆信息 ---
    'body_typ': ['.BODY_TYP'],   # 1=Auto, 2=Utility, 3=Truck
    'restraint': ['REST_MIS'],   # 0=Safe, 1=Misuse (注意这里!)
    'rollover': ['.ROLLOVER'],   # 1=Yes, 2=No
    'speedrel': ['.SPEEDREL'],   # 1=Yes, 2=No
    'mod_year': ['.MOD_YEAR', 'MOD_YEAR', '.YEAR'], # 1=New, 4=Old (>13 years)
    'vehicle_age_bin': ['MOD_YEAR'], # 别名，方便理解

    # --- 2. 人员信息 ---
    'gender': ['.SEX'],          # 1=Male, 2=Female
    'age': ['.AGE'],             # 1=Young, 2=Middle, 3=Old
    'alcohol': ['.ALCOHOL'],     # 1=Yes, 2=No

    # --- 3. 道路情况 ---
    'int_hwy': ['.INT_HWY'],     # 1=Hwy, 0=Other
    'vnum_lan': ['.VNUM_LAN'],   # 1=<=2, 2=3, 3=>3
    'vspd_lim': ['.VSPD_LIM'],   # 1=Slow, 3=Fast (>60mph)
    'valign': ['VALIGN'],        # 1=Straight, 2=Curve
    'vprofile': ['VPROFILE'],    # 1=Flat, 2=Uneven
    'vtrafcon': ['VTRAFCON'],    # 1=Yes, 2=No
    'wrk_zone': ['.WRK_ZONE', 'WRK_ZONE'], # 1,2,3, 4=Unknown

    # --- 4. 环境信息 ---
    'lgt_cond': ['.LGT_COND'],   # 1=Day, 3=Dark
    'weather': ['.WEATHER'],     # 1=Clear, 3=Rain/Snow
    'hour': ['.HOUR'],           # 1=Bedawn, 2=Morn, 3=Aft, 4=Eve
    'day_week': ['.DAY_WEEK'],   # 1=Sun ... 7=Sat
    'month': ['MONTH'],          # 1=Spring...
    'urbanicity': ['.URBANICITY'], # 1=Urban, 2=Rural
    'man_coll': ['Sheet1.MAN_COLL', 'MAN_COLL'] # 碰撞类型
}

# 风险等级映射 (假设保持不变)
RISK_MAPPING = {1: 0, 2: 1, 3: 2}
RISK_NAMES = ['无受伤', '轻伤', '重伤/死亡']

