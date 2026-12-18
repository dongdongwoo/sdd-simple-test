// 예시 데이터. 기획서(UX-admin-earn-borrow-003 v4, 2026-12-09) 시뮬레이터의 초기 데이터를 그대로 옮긴 것이며 실제 데이터가 아니다.
// 화면 코드는 값을 직접 적지 않고 이 모듈에서 받아 쓴다. 나중에 백엔드 응답으로 바뀔 자리다.
// 항목 설명은 docs/planning/00-common.md 7장에 있다. 필드 이름과 뜻을 바꾸지 않는다.
// 타입은 값에서 추론한다(typeof SAMPLE). 필드를 더하거나 바꿀 때는 기획 문서와 함께 바꾼다.

export const SAMPLE = {
  "today": "2026-11-17T08:00:00.000Z",
  "role": "ops",
  "price": {
    "ACRED": 9.12,
    "BUIDL": 1,
    "tAAPL": 230
  },
  "oracleDelay": {
    "ACRED": false,
    "BUIDL": true,
    "tAAPL": true
  },
  "oraclePaused": {
    "ACRED": false,
    "BUIDL": false,
    "tAAPL": true
  },
  "equityOpen": false,
  "collat": [
    {
      "a": "ACRED",
      "type": "DAP-issued",
      "issuer": "",
      "oracle": "Chainlink NAV",
      "max": 40,
      "a1": 45,
      "a2": 52,
      "status": "Approved"
    },
    {
      "a": "BUIDL",
      "type": "External",
      "issuer": "Securitize",
      "oracle": "Chainlink NAV",
      "max": 35,
      "a1": 40,
      "a2": 46,
      "status": "Approved"
    },
    {
      "a": "tAAPL",
      "type": "DAP-issued",
      "issuer": "",
      "oracle": "Chainlink Price Feed",
      "feed": "24/5",
      "max": 40,
      "a1": 45,
      "a2": 50,
      "status": "Approved"
    }
  ],
  "limits": {
    "ap": 1000000,
    "dp": 5000000,
    "mc": 10000000,
    "pt": 20000000,
    "pd": 2000000
  },
  "tier": {
    "INV-0176": "ap",
    "INV-0201": "dp",
    "INV-0233": "ap",
    "INV-0240": "ap",
    "INV-0150": "mc",
    "INV-0251": "ap"
  },
  "globals": {
    "fee": 0.5,
    "lenderFee": 0,
    "feeTo": "0x7d1e…a930",
    "minBorrow": 1000,
    "minLend": 10000
  },
  "treasury": [
    {
      "addr": "0x7d1e…a930",
      "label": "DAP Fee Wallet 1 · BitGo"
    },
    {
      "addr": "0x51ab…0e77",
      "label": "DAP Fee Wallet 2 · BitGo"
    }
  ],
  "markets": [
    {
      "id": "MKT-1031",
      "addr": "0x2b7a…41c9",
      "col": "ACRED",
      "mat": "2026-10-31",
      "lltv": 55,
      "inc": 4.2,
      "status": "Active",
      "exposed": true,
      "blocked": false,
      "borrowed": 0,
      "supplied": 0.5
    },
    {
      "id": "MKT-T1231",
      "addr": "0x6e1f…d2a8",
      "col": "tAAPL",
      "mat": "2026-12-31",
      "lltv": 55,
      "inc": 5,
      "status": "Active",
      "exposed": true,
      "blocked": false,
      "borrowed": 0.88,
      "supplied": 1.3
    },
    {
      "id": "MKT-1120",
      "addr": "0x3c4d…77e0",
      "col": "ACRED",
      "mat": "2026-11-20",
      "lltv": 55,
      "inc": 4.2,
      "status": "Active",
      "exposed": true,
      "blocked": false,
      "borrowed": 0.41,
      "supplied": 0.6
    },
    {
      "id": "MKT-1209",
      "addr": "0x1a2b…9f3c",
      "col": "ACRED",
      "mat": "2026-12-09",
      "lltv": 55,
      "inc": 4.2,
      "status": "Active",
      "exposed": true,
      "blocked": false,
      "borrowed": 1.82,
      "supplied": 2.4
    },
    {
      "id": "MKT-0309A",
      "addr": "0x5c6d…aa01",
      "col": "ACRED",
      "mat": "2027-03-09",
      "lltv": 55,
      "inc": 4.2,
      "status": "Active",
      "exposed": true,
      "blocked": false,
      "borrowed": 0.95,
      "supplied": 1.6
    },
    {
      "id": "MKT-0309B",
      "addr": "0x7e8f…b210",
      "col": "BUIDL",
      "mat": "2027-03-09",
      "lltv": 50,
      "inc": 3,
      "status": "Active",
      "exposed": true,
      "blocked": true,
      "borrowed": 3.1,
      "supplied": 4
    },
    {
      "id": "MKT-0909",
      "addr": "0x9a0b…cc12",
      "col": "ACRED",
      "mat": "2027-09-09",
      "lltv": 55,
      "inc": 4.2,
      "status": "Unregistered",
      "exposed": false,
      "blocked": false,
      "borrowed": 0,
      "supplied": 0,
      "mrm": "MRM-REQ-2026-031"
    },
    {
      "id": "MKT-0612",
      "addr": "0x4e2c…71b0",
      "col": "ACRED",
      "mat": "2027-06-12",
      "lltv": 50,
      "inc": 4.2,
      "status": "Unregistered",
      "exposed": false,
      "blocked": false,
      "borrowed": 0,
      "supplied": 0,
      "mrm": "MRM-REQ-2026-034",
      "eg": "0x4f4f…0a0a"
    }
  ],
  "positions": [
    {
      "id": "POS-0091",
      "inv": "INV-0201",
      "name": "Investor B",
      "hold": true,
      "mkt": "MKT-1209",
      "qty": 520,
      "debt": 2700,
      "rate": 9.2,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-10-21 11:20",
      "notice": {
        "t": "Alert 2",
        "at": "11-16 18:02",
        "ok": true
      }
    },
    {
      "id": "POS-0084",
      "inv": "INV-0176",
      "name": "Investor A",
      "hold": false,
      "mkt": "MKT-1209",
      "qty": 1000,
      "debt": 4604.3,
      "rate": 9.4,
      "orders": 0,
      "liqN": 1,
      "status": "Active",
      "opened": "2026-10-30 14:02",
      "notice": {
        "t": "Alert 1",
        "at": "11-15 09:12",
        "ok": true
      }
    },
    {
      "id": "POS-0077",
      "inv": "INV-0233",
      "name": "Investor C",
      "hold": false,
      "mkt": "MKT-0309B",
      "qty": 50000,
      "debt": 17500,
      "rate": 9.8,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-11-03 10:15",
      "notice": null
    },
    {
      "id": "POS-0102",
      "inv": "INV-0240",
      "name": "Investor D",
      "hold": false,
      "mkt": "MKT-0309A",
      "qty": 300,
      "debt": 1000,
      "rate": 9,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-11-16 17:40",
      "notice": null
    },
    {
      "id": "POS-0061",
      "inv": "INV-0150",
      "name": "Investor E",
      "hold": false,
      "mkt": "MKT-1120",
      "qty": 2600,
      "debt": 12040,
      "rate": 8.9,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-10-02 09:30",
      "notice": {
        "t": "D-7",
        "at": "11-13 10:00",
        "ok": true
      }
    },
    {
      "id": "POS-0066",
      "inv": "INV-0201",
      "name": "Investor B",
      "hold": true,
      "mkt": "MKT-1120",
      "qty": 700,
      "debt": 3310.5,
      "rate": 9,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-10-05 16:44",
      "notice": {
        "t": "D-7",
        "at": "11-13 10:00",
        "ok": false
      }
    },
    {
      "id": "POS-0110",
      "inv": "INV-0251",
      "name": "Investor F",
      "hold": false,
      "mkt": "MKT-T1231",
      "qty": 20,
      "debt": 1800,
      "rate": 8.6,
      "orders": 0,
      "liqN": 0,
      "status": "Active",
      "opened": "2026-11-10 15:20",
      "notice": null
    },
    {
      "id": "POS-0070",
      "inv": "INV-0233",
      "name": "Investor C",
      "hold": false,
      "mkt": "MKT-1120",
      "qty": 0,
      "debt": 0,
      "rate": 9.1,
      "orders": 0,
      "liqN": 0,
      "status": "Repaid",
      "opened": "2026-09-28 13:05",
      "notice": null
    }
  ],
  "posEvents": {
    "POS-0091": [
      [
        "11-16 18:02",
        "Notice",
        "2nd alert sent · Alert 2 (email)",
        "LTV 52.4% reached Alert 2 52%"
      ],
      [
        "11-12 10:30",
        "Notice",
        "1st alert sent · Alert 1 (email)",
        "LTV 45.3% reached Alert 1 45% · Grade Normal → Caution"
      ],
      [
        "10-21 11:20",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x4f1a…9c20 · 520 ACRED supplied · 2,667.06 USDC received · 2,700.00 USDC due at maturity · 9.2% fixed"
      ]
    ],
    "POS-0084": [
      [
        "11-15 09:12",
        "Notice",
        "1st alert sent · Alert 1 (email)",
        "LTV 45.6% reached Alert 1 45% · Grade Normal → Caution"
      ],
      [
        "11-02 16:40",
        "On-chain",
        "Liquidation · before maturity · partial",
        "Seized 40 ACRED · debt repaid 330.12 USDC · stays Active"
      ],
      [
        "10-30 14:02",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x7be2…11d4 · 1,000 ACRED supplied · 4,557.35 USDC received · 4,604.30 USDC due at maturity · 9.4% fixed"
      ]
    ],
    "POS-0077": [
      [
        "11-03 10:15",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x3e90…d512 · 50,000 BUIDL supplied · 17,190.32 USDC borrowed · borrower fee 0.50% 85.95 to DAP · 17,104.37 received · 17,500.00 USDC due at maturity · 9.8% fixed"
      ]
    ],
    "POS-0102": [
      [
        "11-16 17:40",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0xa7d4…02be · 300 ACRED supplied · 977.36 USDC borrowed · borrower fee 0.50% 4.89 to DAP · 972.47 received · 1,000.00 USDC due at maturity · 9.0% fixed"
      ]
    ],
    "POS-0061": [
      [
        "11-13 10:00",
        "Notice",
        "Maturity D-7 sent",
        "12,040.00 USDC due 2026-11-20"
      ],
      [
        "10-24 11:05",
        "On-chain",
        "Collateral added",
        "tx 0x18aa…c4f2 · 200 ACRED"
      ],
      [
        "10-02 09:30",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x93c0…a7e1 · 2,400 ACRED supplied · 11,897.85 USDC received · 12,040.00 USDC due at maturity · 8.9% fixed"
      ]
    ],
    "POS-0066": [
      [
        "11-13 10:00",
        "Notice",
        "Maturity D-7 failed",
        "Email bounced · resend needed"
      ],
      [
        "10-05 16:44",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x2d55…f018 · 700 ACRED supplied · 3,273.37 USDC received · 3,310.50 USDC due at maturity · 9.0% fixed"
      ]
    ],
    "POS-0110": [
      [
        "11-10 15:20",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0xc81e…3b92 · 20 tAAPL supplied · 1,778.63 USDC received · 1,800.00 USDC due at maturity · 8.6% fixed"
      ]
    ],
    "POS-0070": [
      [
        "11-05 14:18",
        "On-chain",
        "Withdraw collateral",
        "tx 0x61d3…8e0c · 450 ACRED returned"
      ],
      [
        "11-05 14:10",
        "On-chain",
        "Repay (full)",
        "tx 0x0e77…b2a9 · 2,000.00 USDC repaid"
      ],
      [
        "09-28 13:05",
        "On-chain",
        "Supply collateral + Take · multicall",
        "1 tx 0x5a0f…6cd3 · 450 ACRED supplied · 1,973.92 USDC received · 2,000.00 USDC due at maturity · 9.1% fixed"
      ]
    ]
  },
  "liqEvents": [
    [
      "2026-11-02 16:40",
      "POS-0084",
      "Before maturity · partial",
      "58.1% → 54.6%",
      "40 ACRED",
      "330.12",
      "0.00",
      "Active"
    ],
    [
      "2026-11-01 09:05",
      "POS-0058",
      "After maturity · full",
      "48.2% → —",
      "412 ACRED",
      "3,604.10",
      "0.00",
      "Liquidated"
    ],
    [
      "2026-09-18 14:22",
      "POS-0031",
      "Before maturity · full",
      "72.4% → —",
      "95 ACRED",
      "640.00",
      "0.00",
      "Liquidated"
    ],
    [
      "2026-07-07 11:10",
      "POS-0012",
      "Before maturity · partial",
      "56.2% → 53.9%",
      "30 ACRED",
      "210.55",
      "0.00",
      "Active"
    ]
  ],
  "vaults": [
    {
      "id": "VLT-001",
      "name": "Hanwha Earn Vault",
      "curator": "Steakhouse",
      "addr": "0x7a3f…6a90",
      "tvl": 12.4,
      "avail": 2.3,
      "apy": 4.35,
      "min": 10000,
      "dapN": 142,
      "dapAmt": 3.6,
      "newDep": true,
      "exposed": true,
      "status": "Active",
      "alloc": [
        [
          "ACRED · 2026-12-09",
          52,
          "2.40M cap"
        ],
        [
          "BUIDL · 2027-03-09",
          31,
          "4.00M cap"
        ],
        [
          "ACRED · 2027-03-09",
          11,
          "1.60M cap"
        ],
        [
          "Idle",
          6,
          "—"
        ]
      ],
      "curatorChanged": false
    },
    {
      "id": "VLT-002",
      "name": "Hanwha Earn Vault II",
      "curator": "Steakhouse",
      "addr": "0x4c1e…1e05",
      "tvl": 3.1,
      "avail": 0.25,
      "apy": 4.1,
      "min": 10000,
      "dapN": 42,
      "dapAmt": 0.61,
      "newDep": true,
      "exposed": true,
      "status": "Active",
      "alloc": [
        [
          "ACRED · 2026-12-09",
          70,
          "2.40M cap"
        ],
        [
          "Idle",
          30,
          "—"
        ]
      ],
      "curatorChanged": false
    }
  ],
  "depositors": {
    "VLT-001": [
      {
        "inv": "INV-0176",
        "name": "Investor A",
        "hold": false,
        "shares": "1,652.31",
        "prin": 170000,
        "cur": 173912.3,
        "since": "2026-07-02",
        "act": "Deposit 50,000 · 10-30",
        "notice": {
          "t": "Deposit completed",
          "ok": true
        }
      },
      {
        "inv": "INV-0201",
        "name": "Investor B",
        "hold": true,
        "shares": "512.10",
        "prin": 50000,
        "cur": 51410.2,
        "since": "2026-08-15",
        "act": "Withdraw 20,000 · 11-12",
        "notice": {
          "t": "Withdrawal completed",
          "ok": false
        }
      },
      {
        "inv": "INV-0233",
        "name": "Investor C",
        "hold": false,
        "shares": "98.44",
        "prin": 10000,
        "cur": 10036.1,
        "since": "2026-11-01",
        "act": "Deposit 10,000 · 11-01",
        "notice": {
          "t": "Deposit completed",
          "ok": true
        }
      }
    ],
    "VLT-002": [
      {
        "inv": "INV-0150",
        "name": "Investor E",
        "hold": false,
        "shares": "402.00",
        "prin": 40000,
        "cur": 40310,
        "since": "2026-09-20",
        "act": "Deposit 40,000 · 09-20",
        "notice": {
          "t": "Deposit completed",
          "ok": true
        }
      }
    ]
  },
  "vaultEvents": {
    "VLT-001": [
      [
        "11-14 11:30",
        "Owner / Sentinel",
        "Revoke pending cap change",
        "Sentinel revoked ACRED · 2027-03-09 cap raise · on-chain event"
      ],
      [
        "11-12 15:20",
        "On-chain",
        "Withdraw",
        "INV-0201 · 20,000 USDC"
      ],
      [
        "11-05 09:00",
        "Curator",
        "Fee change",
        "Performance fee 10% → 10% (no change) · policy doc v2"
      ],
      [
        "10-31 18:00",
        "On-chain",
        "Loss applied",
        "ACRED · 2026-10-31 market shortfall · −0.3%"
      ]
    ],
    "VLT-002": []
  },
  "lps": {
    "MKT-1209": [
      {
        "lp": "INV-L001 · Institution A",
        "order": {
          "id": "ORD-2101",
          "rate": 9,
          "fill": 1500000,
          "tot": 1500000,
          "exp": "10-05",
          "st": "Filled"
        },
        "sup": 1500000,
        "recv": 1515820,
        "loss": 0,
        "st": "Active"
      },
      {
        "lp": "INV-L001 · Institution A",
        "order": {
          "id": "ORD-2207",
          "rate": 9.175465057817966,
          "req": 9.1,
          "fill": 200000,
          "tot": 500000,
          "exp": "11-20",
          "st": "Partially Filled"
        },
        "sup": 200000,
        "recv": 202100,
        "loss": 0,
        "st": "Active"
      },
      {
        "lp": "INV-L002 · Institution B",
        "order": {
          "id": "ORD-2210",
          "rate": 9.3,
          "fill": 0,
          "tot": 300000,
          "exp": "11-22",
          "st": "Open",
          "unfill": true
        },
        "sup": 0,
        "recv": 0,
        "loss": 0,
        "st": null
      },
      {
        "lp": "INV-L003 · Institution C",
        "order": null,
        "sup": 700000,
        "recv": 707400,
        "loss": 0,
        "st": "Active"
      },
      {
        "lp": "INV-L003 · Institution C",
        "order": {
          "id": "ORD-2188",
          "rate": 9.6,
          "fill": 0,
          "tot": 400000,
          "exp": "11-15",
          "st": "Expired"
        },
        "sup": 0,
        "recv": 0,
        "loss": 0,
        "st": null
      },
      {
        "lp": "INV-L001 · Institution A",
        "order": {
          "id": "ORD-2195",
          "rate": 9.5,
          "fill": 0,
          "tot": 250000,
          "exp": "11-25",
          "st": "Cancelled"
        },
        "sup": 0,
        "recv": 0,
        "loss": 0,
        "st": null
      }
    ],
    "MKT-1031": [
      {
        "lp": "INV-L001 · Institution A",
        "order": {
          "id": "ORD-2040",
          "rate": 9.8,
          "fill": 300000,
          "tot": 300000,
          "exp": "10-03",
          "st": "Filled"
        },
        "sup": 300000,
        "recv": 302450,
        "loss": 0,
        "st": "Matured"
      },
      {
        "lp": "INV-L003 · Institution C",
        "order": null,
        "sup": 200000,
        "recv": 201630,
        "loss": 0,
        "st": "Repaid"
      }
    ],
    "MKT-T1231": [
      {
        "lp": "INV-L003 · Institution C",
        "order": null,
        "sup": 1300000,
        "recv": 1318200,
        "loss": 0,
        "st": "Active"
      }
    ]
  },
  "book": {
    "MKT-1209": [
      [
        9,
        400000,
        0,
        "11-19"
      ],
      [
        9.35,
        500000,
        100000,
        "11-21"
      ],
      [
        9.35,
        250000,
        0,
        "11-18"
      ],
      [
        9.7,
        300000,
        0,
        "11-23"
      ],
      [
        10,
        800000,
        300000,
        "11-24"
      ]
    ],
    "MKT-T1231": [
      [
        8.6,
        800000,
        0,
        "11-22"
      ],
      [
        8.9,
        600000,
        200000,
        "11-20"
      ]
    ],
    "MKT-0309A": [
      [
        9.8,
        500000,
        0,
        "11-24"
      ],
      [
        10.2,
        250000,
        0,
        "11-19"
      ]
    ],
    "MKT-1120": [
      [
        9.4,
        150000,
        0,
        "11-18"
      ]
    ]
  },
  "lastFill": {
    "MKT-1209": {
      "rate": 9.1,
      "at": "11-15 13:02"
    },
    "MKT-T1231": {
      "rate": 8.7,
      "at": "11-12 10:41"
    },
    "MKT-0309A": {
      "rate": 9.9,
      "at": "11-09 16:25"
    },
    "MKT-1120": {
      "rate": 9.3,
      "at": "10-29 11:08"
    }
  },
  "lpList": [
    {
      "inv": "INV-L001",
      "name": "Institution A",
      "show": "Institution A",
      "kyb": "2026-09-12",
      "st": "Approved",
      "wallet": "0x5c3d…71a0",
      "users": [
        {
          "n": "Mira Hassan",
          "e": "mira@inst-a.example"
        },
        {
          "n": "Omar Saleh",
          "e": "omar@inst-a.example"
        }
      ]
    },
    {
      "inv": "INV-L003",
      "name": "Institution C",
      "show": "Institution C",
      "kyb": "2026-10-02",
      "st": "Approved",
      "wallet": "0x0e9d…54ab",
      "users": [
        {
          "n": "Lena Fischer",
          "e": "lena@inst-c.example"
        }
      ]
    },
    {
      "inv": "INV-L002",
      "name": "Institution B",
      "show": "Institution B",
      "kyb": "2026-09-30",
      "st": "Revoked",
      "wallet": "0x51c0…aa39",
      "users": []
    }
  ],
  "enter": [
    {
      "inv": "INV-0201 · Investor B",
      "wallet": "0x8972…1861",
      "st": "Add failed",
      "reason": "POA renewed · re-add",
      "req": "11-16 21:04",
      "chain": "—",
      "now": "ok"
    },
    {
      "inv": "INV-0240 · Investor D",
      "wallet": "0xa4a0…0946",
      "st": "Removal pending",
      "reason": "PC classification expired",
      "req": "11-17 08:10",
      "chain": "—",
      "now": "remove"
    },
    {
      "inv": "INV-L002 · Institution B",
      "wallet": "0x51c0…aa39",
      "st": "Removal pending",
      "reason": "LP flag removed",
      "req": "11-17 08:11",
      "chain": "—",
      "now": "remove"
    },
    {
      "inv": "INV-0233 · Investor C",
      "wallet": "0x1fe2…0b77",
      "st": "Member",
      "reason": "4 items complete",
      "req": "10-30 09:00",
      "chain": "10-30 09:02",
      "now": "ok"
    },
    {
      "inv": "INV-0176 · Investor A",
      "wallet": "0x3c1d…88a2",
      "st": "Member",
      "reason": "4 items complete",
      "req": "07-02 10:00",
      "chain": "07-02 10:02",
      "now": "ok",
      "gate": "VG-01"
    },
    {
      "inv": "INV-0233 · Investor C",
      "wallet": "0x1fe2…0b77",
      "st": "Member",
      "reason": "4 items complete",
      "req": "10-30 09:00",
      "chain": "10-30 09:02",
      "now": "ok",
      "gate": "VG-01"
    }
  ],
  "liqs": [
    {
      "n": "Liquidator A · SPV manager",
      "addr": "0x0c3e…19d4",
      "st": "Member",
      "added": "2026-10-28",
      "n30": 3,
      "last": "11-02 16:40"
    },
    {
      "n": "Liquidator B",
      "addr": "0x77ab…e012",
      "st": "Member",
      "added": "2026-11-05",
      "n30": 0,
      "last": "—"
    }
  ],
  "txs": [
    {
      "id": "TX-90412",
      "type": "Gate update",
      "target": "Enter Gate 01",
      "signer": "Ops wallet",
      "at": "11-16 21:04",
      "dwell": "—",
      "st": "Failed",
      "stage": "execution",
      "err": "Nonce too low",
      "parent": null
    },
    {
      "id": "TX-90398",
      "type": "Repay",
      "target": "POS-0066",
      "signer": "Customer",
      "at": "11-16 18:22",
      "dwell": "—",
      "st": "Failed",
      "stage": "custody",
      "err": "Custody rejected · quote expired",
      "parent": null,
      "expired": true
    },
    {
      "id": "TX-90420",
      "type": "Take (borrow)",
      "target": "POS-0102",
      "signer": "Customer",
      "at": "11-17 09:41",
      "dwell": "14 min",
      "st": "Submitted",
      "stage": "",
      "err": "—",
      "parent": null,
      "over": true
    },
    {
      "id": "TX-90377",
      "type": "Gate update",
      "target": "Enter Gate 01",
      "signer": "Ops wallet",
      "at": "11-16 15:02",
      "dwell": "—",
      "st": "Confirmed",
      "stage": "",
      "err": "—",
      "parent": "TX-90370",
      "hash": "0x9f1c…2ab0"
    },
    {
      "id": "TX-90360",
      "type": "Vault deposit",
      "target": "VLT-001",
      "signer": "Customer",
      "at": "11-16 11:10",
      "dwell": "—",
      "st": "Confirmed",
      "stage": "",
      "err": "—",
      "parent": null,
      "hash": "0x44de…9a01"
    }
  ],
  "requests": [
    {
      "id": "REQ-L-0012",
      "type": "settings",
      "target": "ACRED LTV steps",
      "payload": {
        "kind": "collat",
        "a": "ACRED",
        "max": 40,
        "a1": 45,
        "a2": 50
      },
      "summary": "ACRED Alert 2 52% → 50%",
      "by": "ops",
      "at": "11-17 09:20",
      "status": "In Review"
    }
  ],
  "audit": [],
  "setHist": [
    {
      "at": "11-14 16:05",
      "id": "REQ-L-0011",
      "item": "Minimums",
      "chg": "Min Lend Amount 5,000 USDC → 10,000 USDC",
      "by": "Ops Lee",
      "ap": "Sara Kim",
      "from": "LP offers posted after 11-14 16:05"
    },
    {
      "at": "11-10 11:30",
      "id": "REQ-L-0009",
      "item": "BUIDL LTV steps",
      "chg": "Alert 1 46% → 45%",
      "by": "Ops Lee",
      "ap": "Sara Kim",
      "from": "Grade · alerts after customer notice (11-12)"
    },
    {
      "at": "10-28 15:12",
      "id": "REQ-L-0006",
      "item": "Approved collateral",
      "chg": "Add tAAPL · DAP issued",
      "by": "Ops Lee",
      "ap": "Dana Park",
      "from": "On approval"
    }
  ],
  "seq": {
    "req": 13,
    "tx": 90421,
    "ord": 2300
  },
  "lpBal": 420000,
  "gates": [
    {
      "id": "EG-01",
      "kind": "Enter",
      "name": "DAP Enter Gate 01",
      "addr": "0xe61a…07c1",
      "st": "Registered",
      "since": "2026-09-20",
      "base": 211
    },
    {
      "id": "LG-01",
      "kind": "Liquidator",
      "name": "DAP Liquidator Gate 01",
      "addr": "0x1d0c…a4e2",
      "st": "Registered",
      "since": "2026-09-20"
    },
    {
      "id": "VG-01",
      "kind": "Vault",
      "name": "DAP Vault Gate 01",
      "addr": "0x5a7e…c310",
      "st": "Registered",
      "since": "2026-09-20",
      "base": 182
    }
  ],
  "lpXfer": [
    {
      "at": "11-13 09:40",
      "t": "Deposit",
      "amt": 500000,
      "cp": "0x91e4…77b0",
      "st": "Confirmed"
    },
    {
      "at": "10-20 15:05",
      "t": "Withdrawal",
      "amt": 80000,
      "cp": "0x8f2A…55e1",
      "st": "Confirmed"
    },
    {
      "at": "10-01 10:12",
      "t": "Deposit",
      "amt": 1800000,
      "cp": "0x91e4…77b0",
      "st": "Confirmed"
    }
  ],
  "lpEvents": [
    [
      "11-15 13:02",
      "Offer partly taken",
      "ORD-2207 · ACRED · 2026-12-09 · 200,000 / 500,000 USDC taken at 9.18%"
    ],
    [
      "11-14 10:20",
      "Offer posted",
      "ORD-2207 · ACRED · 2026-12-09 · 500,000 USDC · 9.18% on chain (entered 9.10%) · expires 11-20 · 1 tx"
    ],
    [
      "11-10 09:15",
      "Offer cancelled",
      "ORD-2195 · ACRED · 2026-12-09 · 250,000 USDC not taken · 1 tx"
    ],
    [
      "10-31 00:00",
      "Matured",
      "ACRED · 2026-10-31 · 302,450.00 USDC claimable"
    ],
    [
      "10-02 11:40",
      "Offer taken",
      "ORD-2101 · ACRED · 2026-12-09 · 1,500,000 / 1,500,000 USDC taken at 9.0%"
    ]
  ]
};

// 시뮬레이터의 상수. 이름을 그대로 옮겼다.
export const ROLES = {
  "ops": {
    "name": "Ops Lee",
    "label": "Ops · requester"
  },
  "appr": {
    "name": "Sara Kim",
    "label": "Approver"
  },
  "co": {
    "name": "Dana Park",
    "label": "Compliance Officer"
  },
  "lp": {
    "name": "Mira Hassan",
    "label": "LP user · Institution A"
  }
};
export const RT = {
  "mkt_register": {
    "label": "Market registration",
    "role": "appr",
    "checks": [
      "Auto checks pass (re-run on approval)",
      "Maturity · at-maturity rule · LLTV match customer disclosure"
    ]
  },
  "toggle_on": {
    "label": "Re-enable",
    "role": "appr",
    "checks": [
      "Evidence that the block / pause reason is resolved",
      "Customer notice need checked"
    ]
  },
  "vault_register": {
    "label": "Vault registration",
    "role": "appr",
    "checks": [
      "Auto checks pass",
      "Curator and vault policy checked",
      "Min Deposit checked"
    ]
  },
  "vault_change": {
    "label": "Vault change",
    "role": "appr",
    "checks": [
      "Auto checks pass",
      "Curator and vault policy checked",
      "Min Deposit checked"
    ]
  },
  "settings": {
    "label": "Lending Settings change",
    "role": "appr",
    "checks": [
      "Save check passes",
      "Impact preview reviewed",
      "Customer notice schedule checked"
    ]
  },
  "collat_add": {
    "label": "Approved collateral add",
    "role": "co",
    "checks": [
      "Issuer type and issuer checked",
      "Oracle checked",
      "(External) issuer terms and liquidator permission checked"
    ]
  },
  "collat_remove": {
    "label": "Approved collateral remove",
    "role": "co",
    "checks": [
      "Affected markets will be blocked for new borrows",
      "Customer notice need checked"
    ]
  },
  "liq_add": {
    "label": "Liquidator add",
    "role": "co",
    "checks": [
      "Institution KYB completed",
      "Designation letter names this exact address",
      "Address can receive every approved collateral token"
    ]
  },
  "liq_remove": {
    "label": "Liquidator remove",
    "role": "co",
    "checks": [
      "At least one active liquidator remains",
      "Reason checked"
    ]
  },
  "gate_register": {
    "label": "Gate registration",
    "role": "co",
    "checks": [
      "Gate type and list basis checked",
      "DAP operations wallet is the gate admin"
    ]
  },
  "gate_remove": {
    "label": "Gate removal",
    "role": "co",
    "checks": [
      "No market depends on this gate",
      "Reason checked"
    ]
  },
  "lp_register": {
    "label": "LP registration",
    "role": "co",
    "checks": [
      "LP agreement signed",
      "KYB and the 4 KYC items complete",
      "Display name checked"
    ]
  },
  "lp_revoke": {
    "label": "LP revoke",
    "role": "co",
    "checks": [
      "Open offers and lending impact checked",
      "Reason checked"
    ]
  }
};
export const MANCK = {
  "mkt_register": "Checked by hand: loan token USDC · both gates registered · collateral approved · oracle live · LTV steps below LLTV",
  "vault_register": "Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate",
  "vault_change": "Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate"
};
export const REASONS = [
  "Protocol incident",
  "Oracle issue",
  "Curator issue",
  "Cap exhausted",
  "Regulatory request",
  "Other"
];
export const GT = {
  "Safe": "ok",
  "Normal": "neu",
  "Caution": "warn",
  "Liquidatable": "bad"
};
export const CHAIN = {
  "0x9b2d…c7e1": {
    "asset": "USDC",
    "curator": "Steakhouse",
    "fee": "10% performance",
    "alloc": "ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered)",
    "ok": true,
    "vg": "0x5a7e…c310"
  },
  "0x22ff…0a10": {
    "asset": "USDC",
    "curator": "Steakhouse",
    "fee": "10% performance",
    "alloc": "ACRED · 2027-09-09 (not registered)",
    "ok": false,
    "vg": "0x5a7e…c310"
  },
  "0x33aa…7b02": {
    "asset": "USDC",
    "curator": "Steakhouse",
    "fee": "10% performance",
    "alloc": "ACRED · 2026-12-09 (registered)",
    "ok": true,
    "vg": null
  }
};
export const GATE_CAND = [
  {
    "addr": "0xe62b…91d0",
    "kind": "Enter",
    "gate": true,
    "admin": true
  },
  {
    "addr": "0x7f00…beef",
    "kind": "Enter",
    "gate": true,
    "admin": false
  },
  {
    "addr": "0x4f4f…0a0a",
    "kind": "Enter",
    "gate": false,
    "admin": false
  },
  {
    "addr": "0x5b80…d2f4",
    "kind": "Vault",
    "gate": true,
    "admin": true
  }
];
export const LP_CAND = [
  {
    "inv": "INV-L004",
    "name": "Institution D",
    "kyb": "Completed · 2026-11-20",
    "four": [
      true,
      true,
      true,
      true
    ],
    "wallet": "0x9ab1…3f20"
  },
  {
    "inv": "INV-L005",
    "name": "Institution E",
    "kyb": "Completed · 2026-11-25",
    "four": [
      true,
      true,
      false,
      true
    ],
    "wallet": "0x2c77…e810"
  },
  {
    "inv": "INV-L006",
    "name": "Institution F",
    "kyb": "In review",
    "four": [
      false,
      false,
      false,
      false
    ],
    "wallet": "—"
  }
];
export const LIQ_INST = [
  {
    "n": "Institution D · Liquidation desk",
    "kyb": "Completed · 2026-10-14"
  },
  {
    "n": "Institution E",
    "kyb": "Completed · 2026-11-02"
  },
  {
    "n": "Institution F",
    "kyb": "In review"
  }
];
export const FOUR = [
  "KYC",
  "PC classification",
  "POA",
  "AML"
];
export const LPA = {
  "lp": "INV-L001 · Institution A",
  "inv": "INV-L001",
  "name": "Institution A",
  "wallet": "0x5c3d…71a0"
};
export const LPW = {
  "full": "0x5c3d9A41e7b2F08c6D15aE3490Bb7fC2d8e171a0",
  "net": "Base",
  "tok": "USDC"
};
export const RATE_BAND = [
  4,
  15
];
export const PTICK = 0.0001;
export const GL = {
  "fee": [
    "Borrower Fee Rate",
    "%"
  ],
  "lenderFee": [
    "Lender Fee Rate",
    "%"
  ],
  "feeTo": [
    "Fee recipient",
    ""
  ],
  "minBorrow": [
    "Min Borrow Amount",
    " USDC"
  ],
  "minLend": [
    "Min Lend Amount",
    " USDC"
  ]
};
export const LIM = {
  "ap": "Assessed Professional · per investor",
  "dp": "Deemed Professional · per investor",
  "mc": "Market Counterparty · per investor",
  "pt": "Platform outstanding",
  "pd": "Platform daily new"
};
export const DEF_EG = "0xe61a…07c1";
export const DEF_LG = "0x1d0c…a4e2";
export const DEF_VG = "0x5a7e…c310";
/** 유동성 경고선(퍼센트). 가용 유동성 × 100 이 TVL × 이 값보다 작으면 경고다(EARN-001 Q3 답). 1단계에는 바꾸는 화면이 없다. */
export const LIQ_WARN_PCT = 10;
/** 모든 마켓 공통 상수(MKT-003 Q9): 대출 토큰과 만기 처리 규칙 문구. 마켓 조건 표에서 읽는다. */
export const MKT_LOAN_TOKEN = "USDC";
export const MKT_AT_MATURITY = "unpaid debt can be liquidated in full, regardless of LTV";
