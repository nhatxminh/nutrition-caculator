// Reference values. Formula and split sources are listed in docs/plan.md.
// foodShares are DRAFT assumptions (not sourced). The doctor sets them.
const SHARES_ARE_DRAFT = true;
const REF = {
  "under3": {
    "male": {
      "k": -716.45,
      "a": -1.0,
      "h": 17.82,
      "w": 15.06,
      "c": 20
    },
    "female": {
      "k": -69.15,
      "a": 80.0,
      "h": 2.65,
      "w": 54.15,
      "c": 15
    }
  },
  "teen": {
    "male": {
      "inactive": {
        "k": -447.51,
        "a": 3.68,
        "h": 13.01,
        "w": 13.15
      },
      "low": {
        "k": 19.12,
        "a": 3.68,
        "h": 8.62,
        "w": 20.28
      },
      "active": {
        "k": -388.19,
        "a": 3.68,
        "h": 12.66,
        "w": 20.46
      },
      "very": {
        "k": -671.75,
        "a": 3.68,
        "h": 15.38,
        "w": 23.25
      }
    },
    "female": {
      "inactive": {
        "k": 55.59,
        "a": -22.25,
        "h": 8.43,
        "w": 17.07
      },
      "low": {
        "k": -297.54,
        "a": -22.25,
        "h": 12.77,
        "w": 14.73
      },
      "active": {
        "k": -189.55,
        "a": -22.25,
        "h": 11.74,
        "w": 18.34
      },
      "very": {
        "k": -709.59,
        "a": -22.25,
        "h": 18.22,
        "w": 14.25
      }
    }
  },
  "growth": {
    "male": [
      {
        "from": 3,
        "to": 3,
        "c": 20
      },
      {
        "from": 4,
        "to": 8,
        "c": 15
      },
      {
        "from": 9,
        "to": 13,
        "c": 25
      },
      {
        "from": 14,
        "to": 18,
        "c": 20
      }
    ],
    "female": [
      {
        "from": 3,
        "to": 3,
        "c": 15
      },
      {
        "from": 4,
        "to": 8,
        "c": 15
      },
      {
        "from": 9,
        "to": 13,
        "c": 30
      },
      {
        "from": 14,
        "to": 18,
        "c": 20
      }
    ]
  },
  "amdr": {
    "age1to3": {
      "protein": [
        5,
        20
      ],
      "fat": [
        30,
        40
      ],
      "carb": [
        45,
        65
      ]
    },
    "age4to18": {
      "protein": [
        10,
        30
      ],
      "fat": [
        25,
        35
      ],
      "carb": [
        45,
        65
      ]
    }
  },
  "macroSplit": {
    "protein": 15,
    "fat": 30,
    "carb": 55
  },
  "mealSplit": {
    "breakfast": 25,
    "lunch": 35,
    "dinner": 30,
    "snack": 10
  },
  "foodShares": {
    "rice": 45,
    "meat": 12,
    "fish": 8,
    "egg": 5,
    "milk": 10,
    "vegetables": 5,
    "fruit": 5,
    "oil": 10
  },
  "kcalPerGram": {
    "rice": 1.3,
    "meat": 1.44,
    "fish": 1.42,
    "egg": 1.43,
    "milk": 0.62,
    "vegetables": 0.41,
    "fruit": 0.89,
    "oil": 8.84
  }
};
if (typeof module !== 'undefined') module.exports = { REF, SHARES_ARE_DRAFT };
