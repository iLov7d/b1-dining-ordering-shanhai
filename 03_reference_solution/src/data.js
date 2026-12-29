// Auto-synced with ../../02_inputs/menu_data.json (verified by verify/check_package.py)
export const MENU_DATA = {
  "schema_version": "1.0.0",
  "store": {
    "name": "山海小馆",
    "subtitle": "新中式滨海家常菜 · 多桌扫码点餐",
    "branch": "青屿湾旗舰店（演示环境 · 脱敏数据）",
    "hours": "10:30–22:00",
    "currency": "CNY",
    "unit": "fen",
    "rules": {
      "tea_fee_per_guest_fen": 600,
      "delivery_base_fee_fen": 800,
      "delivery_free_threshold_fen": 12800
    }
  },
  "allergens": [
    {
      "id": "shellfish",
      "label": "甲壳/贝类"
    },
    {
      "id": "fish",
      "label": "鱼类"
    },
    {
      "id": "peanut",
      "label": "花生/坚果"
    },
    {
      "id": "gluten",
      "label": "麸质/小麦"
    },
    {
      "id": "soy",
      "label": "大豆"
    },
    {
      "id": "egg",
      "label": "蛋类"
    },
    {
      "id": "dairy",
      "label": "乳制品"
    },
    {
      "id": "sesame",
      "label": "芝麻"
    }
  ],
  "dietary_tags": [
    {
      "id": "signature",
      "label": "招牌"
    },
    {
      "id": "seasonal",
      "label": "时令"
    },
    {
      "id": "spicy",
      "label": "微辣/香辣"
    },
    {
      "id": "vegetarian",
      "label": "素食友好"
    },
    {
      "id": "kids_friendly",
      "label": "儿童友好"
    },
    {
      "id": "low_sugar",
      "label": "低糖清爽"
    }
  ],
  "categories": [
    {
      "id": "combo",
      "name": "超值套餐",
      "short": "套餐",
      "order": 1
    },
    {
      "id": "signature",
      "name": "招牌主菜",
      "short": "主菜",
      "order": 2
    },
    {
      "id": "seafood",
      "name": "时令海味",
      "short": "海味",
      "order": 3
    },
    {
      "id": "dimsum",
      "name": "手工点心",
      "short": "点心",
      "order": 4
    },
    {
      "id": "noodle",
      "name": "粉面主食",
      "short": "主食",
      "order": 5
    },
    {
      "id": "drink",
      "name": "特调饮品",
      "short": "饮品",
      "order": 6
    }
  ],
  "tables": [
    {
      "id": "T01",
      "label": "T01",
      "zone": "靠窗",
      "seats": 2
    },
    {
      "id": "T02",
      "label": "T02",
      "zone": "靠窗",
      "seats": 2
    },
    {
      "id": "T03",
      "label": "T03",
      "zone": "靠窗",
      "seats": 4
    },
    {
      "id": "T04",
      "label": "T04",
      "zone": "大厅",
      "seats": 4
    },
    {
      "id": "T05",
      "label": "T05",
      "zone": "大厅",
      "seats": 4
    },
    {
      "id": "T06",
      "label": "T06",
      "zone": "大厅",
      "seats": 4
    },
    {
      "id": "T07",
      "label": "T07",
      "zone": "大厅",
      "seats": 6
    },
    {
      "id": "T08",
      "label": "T08",
      "zone": "大厅",
      "seats": 6
    },
    {
      "id": "T09",
      "label": "T09",
      "zone": "包厢·听涛",
      "seats": 6
    },
    {
      "id": "T10",
      "label": "T10",
      "zone": "包厢·观澜",
      "seats": 8
    },
    {
      "id": "T11",
      "label": "T11",
      "zone": "包厢·枕云",
      "seats": 10
    },
    {
      "id": "T12",
      "label": "T12",
      "zone": "露台",
      "seats": 4
    }
  ],
  "items": [
    {
      "id": "SIG-01",
      "category": "signature",
      "name": "陈皮花雕红烧肉",
      "pinyin": "cphdhsr",
      "description": "五花三层慢火焖煮两小时，十年新会陈皮解腻生香，色泽红亮酥而不烂。",
      "price_fen": 6800,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature"
      ],
      "allergens": [
        "soy",
        "gluten"
      ],
      "art_key": "braised_pork",
      "option_groups": [
        {
          "id": "portion",
          "name": "份量",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "reg",
              "label": "例份 (约350g)",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "lg",
              "label": "分享大份 (约580g)",
              "price_delta_fen": 3200
            }
          ]
        },
        {
          "id": "addon",
          "name": "配料加料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 3,
          "options": [
            {
              "id": "egg",
              "label": "溏心卤蛋 ×2",
              "price_delta_fen": 800,
              "allergens": [
                "egg",
                "soy"
              ]
            },
            {
              "id": "tofu_knot",
              "label": "吸汁百叶结",
              "price_delta_fen": 600,
              "allergens": [
                "soy"
              ]
            },
            {
              "id": "bun",
              "label": "荷叶夹馍 ×4",
              "price_delta_fen": 1000,
              "allergens": [
                "gluten"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "SIG-02",
      "category": "signature",
      "name": "藤椒脆皮小黄鱼",
      "pinyin": "tjcpxhy",
      "description": "东海小黄鱼去骨外酥里嫩，鲜青藤椒与热油激香，麻而不燥。",
      "price_fen": 7600,
      "packaging_fee_fen": 200,
      "spice_level": 2,
      "sold_out": false,
      "tags": [
        "signature",
        "spicy"
      ],
      "allergens": [
        "fish",
        "gluten"
      ],
      "art_key": "crispy_fish",
      "option_groups": [
        {
          "id": "spice",
          "name": "辣度麻度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "mild",
              "label": "微麻微辣",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "std",
              "label": "标准藤椒",
              "price_delta_fen": 0
            },
            {
              "id": "hot",
              "label": "加倍青花椒",
              "price_delta_fen": 300
            }
          ]
        },
        {
          "id": "addon",
          "name": "配菜加料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 2,
          "options": [
            {
              "id": "lotus",
              "label": "脆藕片",
              "price_delta_fen": 800
            },
            {
              "id": "rice_cake",
              "label": "年糕条",
              "price_delta_fen": 900
            }
          ]
        }
      ]
    },
    {
      "id": "SIG-03",
      "category": "signature",
      "name": "黑松露菌菇砂锅鸡",
      "pinyin": "hsljgsgj",
      "description": "散养走地鸡搭配云南鲜姬松茸与黑松露酱，砂锅啫香上桌。",
      "price_fen": 8800,
      "packaging_fee_fen": 300,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature",
        "seasonal"
      ],
      "allergens": [
        "soy"
      ],
      "art_key": "claypot_chicken",
      "option_groups": [
        {
          "id": "portion",
          "name": "锅型",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "half",
              "label": "半只装 (2-3人)",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "whole",
              "label": "整只锅 (4-6人)",
              "price_delta_fen": 6800
            }
          ]
        }
      ]
    },
    {
      "id": "SIG-04",
      "category": "signature",
      "name": "宫保脆桃虾仁鸡丁",
      "pinyin": "gbctxrjd",
      "description": "酥香核桃仁与脆爽山桃丁、手剥河虾仁爆炒，酸甜荔枝口。",
      "price_fen": 6400,
      "packaging_fee_fen": 200,
      "spice_level": 1,
      "sold_out": false,
      "tags": [
        "spicy"
      ],
      "allergens": [
        "shellfish",
        "peanut",
        "soy"
      ],
      "art_key": "kungpao",
      "option_groups": [
        {
          "id": "spice",
          "name": "辣度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "none",
              "label": "不辣糖醋",
              "price_delta_fen": 0
            },
            {
              "id": "mild",
              "label": "微辣荔枝",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "med",
              "label": "干辣喷香",
              "price_delta_fen": 0
            }
          ]
        }
      ]
    },
    {
      "id": "SIG-05",
      "category": "signature",
      "name": "金汤酸菜有机嫩豆腐",
      "pinyin": "jtscyjndf",
      "description": "老坛自然发酵酸菜熬制金汤，内酯嫩豆腐滑嫩入味，全素可选。",
      "price_fen": 4200,
      "packaging_fee_fen": 200,
      "spice_level": 1,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "low_sugar"
      ],
      "allergens": [
        "soy"
      ],
      "art_key": "golden_tofu",
      "option_groups": [
        {
          "id": "addon",
          "name": "加料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 2,
          "options": [
            {
              "id": "enoki",
              "label": "金针菇",
              "price_delta_fen": 600
            },
            {
              "id": "glass_noodle",
              "label": "红薯粉",
              "price_delta_fen": 700
            }
          ]
        }
      ]
    },
    {
      "id": "SEA-01",
      "category": "seafood",
      "name": "蒜蓉粉丝蒸活鲍鱼",
      "pinyin": "srfszhby",
      "description": "鲜活八头鲍鱼现撬改刀，金银蒜蓉与龙口粉丝蒸腾海味鲜甜。",
      "price_fen": 9800,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature",
        "seasonal"
      ],
      "allergens": [
        "shellfish",
        "soy",
        "gluten"
      ],
      "art_key": "steamed_abalone",
      "option_groups": [
        {
          "id": "count",
          "name": "只数",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "p4",
              "label": "4只装",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "p6",
              "label": "6只装",
              "price_delta_fen": 4400
            },
            {
              "id": "p8",
              "label": "8只宴享装",
              "price_delta_fen": 8600
            }
          ]
        },
        {
          "id": "garlic",
          "name": "调味",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "gold_garlic",
              "label": "金银蒜蓉",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "scallion_ginger",
              "label": "清蒸葱姜（无麸质）",
              "price_delta_fen": 0
            },
            {
              "id": "black_bean",
              "label": "豉椒微辣",
              "price_delta_fen": 400
            }
          ]
        }
      ]
    },
    {
      "id": "SEA-02",
      "category": "seafood",
      "name": "葱油白灼九节虾",
      "pinyin": "cybzjjx",
      "description": "当日港船鲜捕九节虾，快灼保持脆弹肉质，配特调海鲜蘸汁。",
      "price_fen": 8600,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "seasonal",
        "low_sugar"
      ],
      "allergens": [
        "shellfish",
        "soy"
      ],
      "art_key": "poached_shrimp",
      "option_groups": [
        {
          "id": "cook",
          "name": "做法",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "blanch",
              "label": "原味白灼",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "salt_pepper",
              "label": "椒盐酥壳",
              "price_delta_fen": 600
            },
            {
              "id": "butter_garlic",
              "label": "黄油蒜香",
              "price_delta_fen": 800,
              "allergens": [
                "dairy"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "SEA-03",
      "category": "seafood",
      "name": "雪菜黄鱼年糕煲",
      "pinyin": "xchyngb",
      "description": "宁式雪菜与奶白鱼骨高汤煨煮嫩滑黄鱼片，宁波年糕软糯挂汁。",
      "price_fen": 7200,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "kids_friendly"
      ],
      "allergens": [
        "fish",
        "soy"
      ],
      "art_key": "fish_soup",
      "option_groups": [
        {
          "id": "addon",
          "name": "加料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 2,
          "options": [
            {
              "id": "extra_cake",
              "label": "加一份手打年糕",
              "price_delta_fen": 800
            },
            {
              "id": "tofu_skin",
              "label": "加一份响铃卷",
              "price_delta_fen": 1000,
              "allergens": [
                "soy"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "SEA-04",
      "category": "seafood",
      "name": "避风塘香辣面包蟹",
      "pinyin": "bftxlmbx",
      "description": "当季爆膏面包蟹，金黄炸蒜与豆豉酥粒干炒，鲜香十足。",
      "price_fen": 16800,
      "packaging_fee_fen": 400,
      "spice_level": 2,
      "sold_out": true,
      "tags": [
        "seasonal",
        "spicy"
      ],
      "allergens": [
        "shellfish",
        "gluten",
        "soy"
      ],
      "art_key": "crab",
      "option_groups": []
    },
    {
      "id": "SEA-05",
      "category": "seafood",
      "name": "盐焗花蛤拌青瓜",
      "pinyin": "yjhhbqg",
      "description": "开口花蛤海盐低温焗熟，配现拍水果黄瓜与芝麻香油凉拌。",
      "price_fen": 3800,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "low_sugar"
      ],
      "allergens": [
        "shellfish",
        "sesame"
      ],
      "art_key": "clam_salad",
      "option_groups": []
    },
    {
      "id": "DIM-01",
      "category": "dimsum",
      "name": "鲜肉虾仁小笼包",
      "pinyin": "xrxrxlb",
      "description": "手擀21褶薄皮，现包鲜肉配整颗海虾仁，轻咬满口清鲜汤汁。",
      "price_fen": 2800,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature",
        "kids_friendly"
      ],
      "allergens": [
        "shellfish",
        "gluten",
        "soy",
        "sesame"
      ],
      "art_key": "xiaolongbao",
      "option_groups": [
        {
          "id": "count",
          "name": "笼数规格",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "p6",
              "label": "一笼 6 只",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "p10",
              "label": "分享 10 只",
              "price_delta_fen": 1600
            }
          ]
        }
      ]
    },
    {
      "id": "DIM-02",
      "category": "dimsum",
      "name": "酥皮核桃马蹄糕",
      "pinyin": "sphtmtg",
      "description": "广式清甜马蹄糕切厚片煎至微焦，撒烘香核桃碎，老少皆宜。",
      "price_fen": 2400,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "kids_friendly"
      ],
      "allergens": [
        "peanut"
      ],
      "art_key": "water_chestnut_cake",
      "option_groups": []
    },
    {
      "id": "DIM-03",
      "category": "dimsum",
      "name": "葱油芝麻千层饼",
      "pinyin": "cyzmqcb",
      "description": "现擀开酥层层薄脆，香葱末与白芝麻高温烤出诱人焦香。",
      "price_fen": 1800,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "vegetarian"
      ],
      "allergens": [
        "gluten",
        "sesame"
      ],
      "art_key": "scallion_pancake",
      "option_groups": []
    },
    {
      "id": "DIM-04",
      "category": "dimsum",
      "name": "黑芝麻流心奶黄包",
      "pinyin": "hzmlxnhb",
      "description": "松软面皮裹咸蛋黄奶黄与现磨黑芝麻双层流心，现蒸热卖。",
      "price_fen": 2200,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "kids_friendly"
      ],
      "allergens": [
        "gluten",
        "egg",
        "dairy",
        "sesame"
      ],
      "art_key": "custard_bun",
      "option_groups": []
    },
    {
      "id": "DIM-05",
      "category": "dimsum",
      "name": "手拍蒜泥脆萝卜",
      "pinyin": "spsnclb",
      "description": "脆爽白萝卜佐微甜陈醋与小米椒，开胃解腻小菜。",
      "price_fen": 1600,
      "packaging_fee_fen": 100,
      "spice_level": 1,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "low_sugar"
      ],
      "allergens": [],
      "art_key": "pickled_radish",
      "option_groups": []
    },
    {
      "id": "NOO-01",
      "category": "noodle",
      "name": "海鲜老卤黄鱼面",
      "pinyin": "hxllym",
      "description": "熬足六小时的金黄鱼汤底，现拉细面配去骨黄鱼肉与花蛤鲜汤。",
      "price_fen": 4600,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature"
      ],
      "allergens": [
        "fish",
        "shellfish",
        "gluten",
        "soy"
      ],
      "art_key": "seafood_noodle",
      "option_groups": [
        {
          "id": "noodle_type",
          "name": "面条种类",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "fine",
              "label": "细碱水面",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "wide",
              "label": "手擀宽面",
              "price_delta_fen": 0
            },
            {
              "id": "rice_vermicelli",
              "label": "米粉（少麸质替代）",
              "price_delta_fen": 200
            }
          ]
        },
        {
          "id": "addon",
          "name": "加料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 3,
          "options": [
            {
              "id": "poached_egg",
              "label": "嫩煎荷包蛋",
              "price_delta_fen": 500,
              "allergens": [
                "egg"
              ]
            },
            {
              "id": "shrimp_extra",
              "label": "加鲜虾 3 只",
              "price_delta_fen": 1200,
              "allergens": [
                "shellfish"
              ]
            },
            {
              "id": "greens",
              "label": "烫青菜",
              "price_delta_fen": 400
            }
          ]
        }
      ]
    },
    {
      "id": "NOO-02",
      "category": "noodle",
      "name": "松茸时蔬焖饭",
      "pinyin": "srssmf",
      "description": "五常新米与鲜松茸、胡萝卜、青豆陶锅现焖，粒粒油润清香。",
      "price_fen": 3400,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "kids_friendly",
        "low_sugar"
      ],
      "allergens": [
        "soy"
      ],
      "art_key": "mushroom_rice",
      "option_groups": [
        {
          "id": "size",
          "name": "份量",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "single",
              "label": "单人碗",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "pot",
              "label": "2-3人砂锅",
              "price_delta_fen": 2800
            }
          ]
        }
      ]
    },
    {
      "id": "NOO-03",
      "category": "noodle",
      "name": "川香花生担担拌面",
      "pinyin": "cxhsddbm",
      "description": "现烘熟花生碎与芝麻辣油拌入劲道面条，附脆芽菜与鲜肉末。",
      "price_fen": 2600,
      "packaging_fee_fen": 200,
      "spice_level": 2,
      "sold_out": false,
      "tags": [
        "spicy"
      ],
      "allergens": [
        "peanut",
        "gluten",
        "sesame",
        "soy"
      ],
      "art_key": "dandan_noodle",
      "option_groups": []
    },
    {
      "id": "NOO-04",
      "category": "noodle",
      "name": "五常稻花香白米饭",
      "pinyin": "wcdhxbmf",
      "description": "现蒸东北五常新米，清甜软糯。",
      "price_fen": 600,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "vegetarian",
        "kids_friendly"
      ],
      "allergens": [],
      "art_key": "steamed_rice",
      "option_groups": []
    },
    {
      "id": "DRK-01",
      "category": "drink",
      "name": "海盐青梅气泡饮",
      "pinyin": "hyqmqpy",
      "description": "手工腌渍青梅汁兑入冰镇气泡水与海盐沿杯，酸甜解腻。",
      "price_fen": 1900,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature",
        "low_sugar"
      ],
      "allergens": [],
      "art_key": "plum_soda",
      "option_groups": [
        {
          "id": "temp",
          "name": "温度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "ice",
              "label": "标准冰",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "less_ice",
              "label": "少冰",
              "price_delta_fen": 0
            },
            {
              "id": "room",
              "label": "去冰常温",
              "price_delta_fen": 0
            }
          ]
        },
        {
          "id": "sweet",
          "name": "甜度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "s100",
              "label": "标准糖",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "s50",
              "label": "半糖清爽",
              "price_delta_fen": 0
            },
            {
              "id": "s0",
              "label": "无糖微酸",
              "price_delta_fen": 0
            }
          ]
        }
      ]
    },
    {
      "id": "DRK-02",
      "category": "drink",
      "name": "桂花冰酿乌龙",
      "pinyin": "ghbnwl",
      "description": "高山炭焙乌龙冷萃 12 小时，融入金桂花蜜。",
      "price_fen": 2200,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "seasonal",
        "low_sugar"
      ],
      "allergens": [],
      "art_key": "oolong_tea",
      "option_groups": [
        {
          "id": "temp",
          "name": "温度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "cold",
              "label": "冰镇",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "hot",
              "label": "温热（壶装）",
              "price_delta_fen": 400
            }
          ]
        },
        {
          "id": "addon",
          "name": "小料",
          "type": "addon",
          "required": false,
          "minSelect": 0,
          "maxSelect": 2,
          "options": [
            {
              "id": "cheese_foam",
              "label": "海盐芝士奶盖",
              "price_delta_fen": 600,
              "allergens": [
                "dairy"
              ]
            },
            {
              "id": "osmanthus_jelly",
              "label": "手搓桂花冻",
              "price_delta_fen": 400
            }
          ]
        }
      ]
    },
    {
      "id": "DRK-03",
      "category": "drink",
      "name": "鲜榨椰香杨枝甘露",
      "pinyin": "xzyxyzgl",
      "description": "台农芒果泥、鲜拆西柚粒与冷榨厚椰乳，香滑清凉。",
      "price_fen": 2600,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "kids_friendly"
      ],
      "allergens": [
        "dairy"
      ],
      "art_key": "mango_pomelo",
      "option_groups": []
    },
    {
      "id": "DRK-04",
      "category": "drink",
      "name": "手打柠檬鸭屎香",
      "pinyin": "sdnmysx",
      "description": "香水柠檬暴打释油，凤凰单丛鸭屎香茶底回甘明亮。",
      "price_fen": 1800,
      "packaging_fee_fen": 100,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "low_sugar"
      ],
      "allergens": [],
      "art_key": "lemon_tea",
      "option_groups": [
        {
          "id": "sweet",
          "name": "甜度",
          "type": "spec",
          "required": true,
          "minSelect": 1,
          "maxSelect": 1,
          "options": [
            {
              "id": "s70",
              "label": "推荐七分糖",
              "price_delta_fen": 0,
              "default": true
            },
            {
              "id": "s30",
              "label": "三分微甜",
              "price_delta_fen": 0
            },
            {
              "id": "s0",
              "label": "不额外加糖",
              "price_delta_fen": 0
            }
          ]
        }
      ]
    },
    {
      "id": "COMBO-01",
      "category": "combo",
      "name": "双人山海尝鲜套餐",
      "pinyin": "srshcxtc",
      "description": "严选招牌主菜 + 时令海味 + 手工点心 + 2 杯特调饮品，比单点最高立省 ¥38。",
      "price_fen": 16800,
      "packaging_fee_fen": 300,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature"
      ],
      "allergens": [
        "shellfish",
        "soy",
        "gluten"
      ],
      "art_key": "combo_duo",
      "combo_slots": [
        {
          "id": "main",
          "name": "招牌主菜（必选 1 道）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "c_pork",
              "label": "陈皮花雕红烧肉（例份）",
              "ref_item_id": "SIG-01",
              "upgrade_delta_fen": 0,
              "allergens": [
                "soy",
                "gluten"
              ]
            },
            {
              "id": "c_fish",
              "label": "藤椒脆皮小黄鱼",
              "ref_item_id": "SIG-02",
              "upgrade_delta_fen": 800,
              "allergens": [
                "fish",
                "gluten"
              ]
            },
            {
              "id": "c_chicken",
              "label": "黑松露菌菇砂锅鸡（半只）",
              "ref_item_id": "SIG-03",
              "upgrade_delta_fen": 1800,
              "allergens": [
                "soy"
              ]
            }
          ]
        },
        {
          "id": "side",
          "name": "配菜 / 点心（必选 1 道）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "c_xlb",
              "label": "鲜肉虾仁小笼包（6只）",
              "ref_item_id": "DIM-01",
              "upgrade_delta_fen": 0,
              "allergens": [
                "shellfish",
                "gluten",
                "soy",
                "sesame"
              ]
            },
            {
              "id": "c_clam",
              "label": "盐焗花蛤拌青瓜",
              "ref_item_id": "SEA-05",
              "upgrade_delta_fen": 600,
              "allergens": [
                "shellfish",
                "sesame"
              ]
            },
            {
              "id": "c_radish",
              "label": "手拍蒜泥脆萝卜",
              "ref_item_id": "DIM-05",
              "upgrade_delta_fen": 0,
              "allergens": []
            }
          ]
        },
        {
          "id": "drinks",
          "name": "特调饮品（任选 2 杯）",
          "minSelect": 2,
          "maxSelect": 2,
          "choices": [
            {
              "id": "c_plum",
              "label": "海盐青梅气泡饮",
              "ref_item_id": "DRK-01",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "c_lemon",
              "label": "手打柠檬鸭屎香",
              "ref_item_id": "DRK-04",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "c_oolong",
              "label": "桂花冰酿乌龙",
              "ref_item_id": "DRK-02",
              "upgrade_delta_fen": 300,
              "allergens": []
            },
            {
              "id": "c_mango",
              "label": "鲜榨椰香杨枝甘露",
              "ref_item_id": "DRK-03",
              "upgrade_delta_fen": 600,
              "allergens": [
                "dairy"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "COMBO-02",
      "category": "combo",
      "name": "四人欢聚山海家宴",
      "pinyin": "srhjshjy",
      "description": "硬菜齐全的家庭聚餐组合，含 2 道主菜 + 1 道海味 + 2 道点心 + 主食组合。",
      "price_fen": 32800,
      "packaging_fee_fen": 500,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "signature",
        "seasonal"
      ],
      "allergens": [
        "shellfish",
        "fish",
        "soy",
        "gluten"
      ],
      "art_key": "combo_family",
      "combo_slots": [
        {
          "id": "mains",
          "name": "招牌主菜（任选 2 道）",
          "minSelect": 2,
          "maxSelect": 2,
          "choices": [
            {
              "id": "f_pork",
              "label": "陈皮花雕红烧肉（例份）",
              "ref_item_id": "SIG-01",
              "upgrade_delta_fen": 0,
              "allergens": [
                "soy",
                "gluten"
              ]
            },
            {
              "id": "f_fish",
              "label": "藤椒脆皮小黄鱼",
              "ref_item_id": "SIG-02",
              "upgrade_delta_fen": 600,
              "allergens": [
                "fish",
                "gluten"
              ]
            },
            {
              "id": "f_chicken",
              "label": "黑松露菌菇砂锅鸡（半只）",
              "ref_item_id": "SIG-03",
              "upgrade_delta_fen": 1200,
              "allergens": [
                "soy"
              ]
            },
            {
              "id": "f_tofu",
              "label": "金汤酸菜有机嫩豆腐",
              "ref_item_id": "SIG-05",
              "upgrade_delta_fen": 0,
              "allergens": [
                "soy"
              ]
            }
          ]
        },
        {
          "id": "seafood",
          "name": "时令海味（必选 1 道）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "f_shrimp",
              "label": "葱油白灼九节虾",
              "ref_item_id": "SEA-02",
              "upgrade_delta_fen": 0,
              "allergens": [
                "shellfish",
                "soy"
              ]
            },
            {
              "id": "f_abalone",
              "label": "蒜蓉粉丝蒸活鲍鱼（4只）",
              "ref_item_id": "SEA-01",
              "upgrade_delta_fen": 1200,
              "allergens": [
                "shellfish",
                "soy",
                "gluten"
              ]
            },
            {
              "id": "f_soup",
              "label": "雪菜黄鱼年糕煲",
              "ref_item_id": "SEA-03",
              "upgrade_delta_fen": 0,
              "allergens": [
                "fish",
                "soy"
              ]
            }
          ]
        },
        {
          "id": "staple",
          "name": "主食（必选 1 项）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "f_rice4",
              "label": "五常白米饭 ×4",
              "ref_item_id": "NOO-04",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "f_mushpot",
              "label": "松茸时蔬焖饭（砂锅）",
              "ref_item_id": "NOO-02",
              "upgrade_delta_fen": 1800,
              "allergens": [
                "soy"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "COMBO-03",
      "category": "combo",
      "name": "一人食海鲜面套餐",
      "pinyin": "yrshxmtc",
      "description": "工作日晚餐优选：主食 1 碗 + 爽口小菜 + 清润饮品。",
      "price_fen": 6800,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "seasonal"
      ],
      "allergens": [
        "gluten",
        "soy"
      ],
      "art_key": "combo_solo",
      "combo_slots": [
        {
          "id": "main",
          "name": "主食（必选 1 碗）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "s_noodle",
              "label": "海鲜老卤黄鱼面",
              "ref_item_id": "NOO-01",
              "upgrade_delta_fen": 0,
              "allergens": [
                "fish",
                "shellfish",
                "gluten",
                "soy"
              ]
            },
            {
              "id": "s_rice",
              "label": "松茸时蔬焖饭",
              "ref_item_id": "NOO-02",
              "upgrade_delta_fen": 0,
              "allergens": [
                "soy"
              ]
            },
            {
              "id": "s_dandan",
              "label": "川香花生担担拌面",
              "ref_item_id": "NOO-03",
              "upgrade_delta_fen": 0,
              "allergens": [
                "peanut",
                "gluten",
                "sesame",
                "soy"
              ]
            }
          ]
        },
        {
          "id": "drink",
          "name": "饮品（必选 1 杯）",
          "minSelect": 1,
          "maxSelect": 1,
          "choices": [
            {
              "id": "s_plum",
              "label": "海盐青梅气泡饮",
              "ref_item_id": "DRK-01",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "s_lemon",
              "label": "手打柠檬鸭屎香",
              "ref_item_id": "DRK-04",
              "upgrade_delta_fen": 0,
              "allergens": []
            }
          ]
        }
      ]
    },
    {
      "id": "COMBO-04",
      "category": "combo",
      "name": "滨海下午茶点心拼盘",
      "pinyin": "bhxwcdxpp",
      "description": "点心两款搭配两杯招牌饮品，适合午后小聚。",
      "price_fen": 6200,
      "packaging_fee_fen": 200,
      "spice_level": 0,
      "sold_out": false,
      "tags": [
        "kids_friendly"
      ],
      "allergens": [
        "gluten"
      ],
      "art_key": "combo_tea",
      "combo_slots": [
        {
          "id": "dimsum",
          "name": "点心（任选 2 款）",
          "minSelect": 2,
          "maxSelect": 2,
          "choices": [
            {
              "id": "t_cake",
              "label": "酥皮核桃马蹄糕",
              "ref_item_id": "DIM-02",
              "upgrade_delta_fen": 0,
              "allergens": [
                "peanut"
              ]
            },
            {
              "id": "t_pancake",
              "label": "葱油芝麻千层饼",
              "ref_item_id": "DIM-03",
              "upgrade_delta_fen": 0,
              "allergens": [
                "gluten",
                "sesame"
              ]
            },
            {
              "id": "t_bun",
              "label": "黑芝麻流心奶黄包",
              "ref_item_id": "DIM-04",
              "upgrade_delta_fen": 0,
              "allergens": [
                "gluten",
                "egg",
                "dairy",
                "sesame"
              ]
            }
          ]
        },
        {
          "id": "drink",
          "name": "饮品（必选 2 杯）",
          "minSelect": 2,
          "maxSelect": 2,
          "choices": [
            {
              "id": "t_oolong",
              "label": "桂花冰酿乌龙",
              "ref_item_id": "DRK-02",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "t_lemon",
              "label": "手打柠檬鸭屎香",
              "ref_item_id": "DRK-04",
              "upgrade_delta_fen": 0,
              "allergens": []
            },
            {
              "id": "t_mango",
              "label": "鲜榨椰香杨枝甘露",
              "ref_item_id": "DRK-03",
              "upgrade_delta_fen": 400,
              "allergens": [
                "dairy"
              ]
            }
          ]
        }
      ]
    }
  ],
  "coupons": [
    {
      "id": "SAVE20",
      "name": "满 120 减 20",
      "description": "单点/套餐均参与凑单，可与免配送费券叠加，不可与其他满减/折扣券叠加。",
      "discount_type": "threshold_off",
      "min_spend_fen": 12000,
      "discount_fen": 2000,
      "stackable": true,
      "stack_group": "food_promo",
      "dining_modes": [
        "dine_in",
        "takeout",
        "delivery"
      ],
      "applicable_categories": [],
      "excluded_categories": []
    },
    {
      "id": "SAVE45",
      "name": "满 240 减 45",
      "description": "聚餐欢享券，不含特调饮品凑单（不可与折扣券/其他满减叠加）。",
      "discount_type": "threshold_off",
      "min_spend_fen": 24000,
      "discount_fen": 4500,
      "stackable": true,
      "stack_group": "food_promo",
      "dining_modes": [
        "dine_in",
        "takeout",
        "delivery"
      ],
      "applicable_categories": [],
      "excluded_categories": [
        "drink"
      ]
    },
    {
      "id": "DISC88",
      "name": "招牌 88 折（最高减 ¥50）",
      "description": "仅限堂食与自取，不含超值套餐；不可与任何其他优惠券叠加。",
      "discount_type": "percent",
      "min_spend_fen": 10000,
      "discount_percent": 88,
      "max_discount_fen": 5000,
      "stackable": false,
      "stack_group": "exclusive",
      "dining_modes": [
        "dine_in",
        "takeout"
      ],
      "applicable_categories": [],
      "excluded_categories": [
        "combo"
      ]
    },
    {
      "id": "NEW15",
      "name": "新客无门槛立减 ¥15",
      "description": "菜品满 ¥50 可用；互斥专享券，不可与其他券叠加。",
      "discount_type": "threshold_off",
      "min_spend_fen": 5000,
      "discount_fen": 1500,
      "stackable": false,
      "stack_group": "exclusive",
      "dining_modes": [
        "dine_in",
        "takeout",
        "delivery"
      ],
      "applicable_categories": [],
      "excluded_categories": []
    },
    {
      "id": "FREEDEL",
      "name": "外卖免配送费券",
      "description": "外卖模式专用，可与一张满减券叠加使用（若已满 ¥128 免运则自动跳过）。",
      "discount_type": "delivery_fee_waiver",
      "min_spend_fen": 3000,
      "discount_fen": 800,
      "stackable": true,
      "stack_group": "delivery_promo",
      "dining_modes": [
        "delivery"
      ],
      "applicable_categories": [],
      "excluded_categories": []
    },
    {
      "id": "DRINKFREE",
      "name": "赠饮抵扣券（最高抵 ¥19）",
      "description": "购物车含任意饮品且菜品满 ¥88 可抵 1 杯最低价饮品（可与免配送费券叠加）。",
      "discount_type": "free_dish",
      "min_spend_fen": 8800,
      "discount_fen": 1900,
      "target_category": "drink",
      "stackable": true,
      "stack_group": "food_promo",
      "dining_modes": [
        "dine_in",
        "takeout",
        "delivery"
      ],
      "applicable_categories": [],
      "excluded_categories": []
    }
  ]
};
