window.CONTENT = {
  "params": {
    "startCenter": 50,
    "halfWidth": 40,
    "oppositionShift": -5,
    "spacing": 40,
    "extreme": 80,
    "runOrder": [
      "Drought",
      "Blight",
      "Eminent domain",
      "Overproduction",
      "Drought",
      "Price crash",
      "Eminent domain",
      "Overproduction"
    ],
    "farmTiles": 24,
    "handKeys": [
      "LIB-P",
      "LIB-M",
      "PRO-M",
      "SOC",
      "OBJ"
    ]
  },
  "personas": [
    {
      "id": "Objectivist",
      "standard": "the individual",
      "vocabulary": "rights",
      "arguesFor": 80,
      "role": "Fixed pole. Always argues from rights, always for the full market policy."
    },
    {
      "id": "Libertarian",
      "standard": "the greater good",
      "vocabulary": "economics",
      "arguesFor": 40,
      "role": "Swing, market side. Practical card is silent on the standard; common-good card names it."
    },
    {
      "id": "Progressive",
      "standard": "need",
      "vocabulary": "rights, expertise",
      "arguesFor": -40,
      "role": "Swing, control side. Practical card: experts should manage it. Moral card: borrows rights vocabulary for a collective conclusion."
    },
    {
      "id": "Socialist",
      "standard": "the collective",
      "vocabulary": "justice, equality",
      "arguesFor": -80,
      "role": "Fixed pole. Always argues morally, always for control. Also the opposition slot every crisis."
    }
  ],
  "crises": [
    {
      "id": "Drought",
      "title": "Drought",
      "trigger": "A drought has left the valley short of water. Almost no rain has fallen. During the drought, crops that need lots of water grow only half as much. Crops that get extra water grow as usual.",
      "lobby": "Valley Water Users' Association",
      "lobbyAsk": -40,
      "policies": [
        {
          "pos": 80,
          "name": "Farms can buy and sell water",
          "immediate": "You can buy and sell water. In a drought, buying water costs 12 coins for each thirsty crop, and selling your water earns 6 coins for each one.",
          "drag": "None",
          "modifier": "unlockedActions: [tradeWaterRights]",
          "effects": [
            {
              "type": "unlockAction",
              "action": "tradeWaterRights",
              "buy": 12,
              "sell": 6,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 40,
          "name": "Every farm can build its own well",
          "immediate": "You can build your own well. A new well is ready next season. In a drought, a working well waters your thirsty crops.",
          "drag": "None",
          "modifier": "unlockedActions: [drillWell]",
          "effects": [
            {
              "type": "unlockAction",
              "action": "drillWell",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "A public water company does the pumping",
          "immediate": "A public water company now pumps water for the whole valley. So any well on your farm is sealed. While this drought lasts, the company sells you water for just what it costs to pump.",
          "drag": "From now on, you pay a water bill. Any well on your farm stays sealed. You can't build a new well, and you can't buy or sell water with other farms.",
          "dragLater": [
            {
              "when": "wellsOpen",
              "text": "From now on, you pay a water bill. You can't buy or sell water with other farms."
            },
            {
              "when": "waterTrade",
              "text": "From now on, you pay a water bill. Any well on your farm stays sealed. You can't build a new well."
            }
          ],
          "modifier": "waterAtCost: this drought; feePerTick: small; sealedBuildings: [well]; lockedActions: [drillWell, tradeWater]",
          "effects": [
            {
              "type": "waterAtCost",
              "duration": "crisis"
            },
            {
              "type": "fee",
              "per": "tick",
              "amount": "small",
              "duration": "standing"
            },
            {
              "type": "sealBuilding",
              "building": "well",
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "drillWell",
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "tradeWater",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -40,
          "name": "A water board with a rising water tax",
          "immediate": "The water board now does all the pumping. So any well on your farm is sealed. You pay a tax on every gallon the board pumps for you, and the tax goes up as you use more. Only about 60% of your thirsty crops get water. In this drought, they get just enough to grow half as much. The rest dry up and die.",
          "drag": "The rising water tax stays. From now on, only about 60% of your thirsty crops get water each season, and the rest die. Any well on your farm stays sealed. You can't build a new well, and you can't buy or sell water with other farms.",
          "modifier": "waterTax: rises per unit pumped; effective irrigationCap ≈ 0.6 × planted; sealedBuildings: [well]; lockedActions: [tradeWater, drillWell]",
          "effects": [
            {
              "type": "waterTax",
              "schedule": "rising",
              "duration": "standing"
            },
            {
              "type": "irrigationCap",
              "fraction": 0.6,
              "duration": "standing"
            },
            {
              "type": "sealBuilding",
              "building": "well",
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "drillWell",
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "tradeWater",
              "duration": "standing"
            }
          ],
          "tilesLost": 4,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -80,
          "name": "Water handed out by need",
          "immediate": "Water is handed out by need. Your farm gets water for only about 40% of your thirsty crops. The rest die. Your well is sealed.",
          "drag": "Your water stays limited to about 40% of your thirsty crops. Your well stays sealed. You can't buy or sell water with other farms.",
          "modifier": "irrigationCap: 0.4 × planted; lockedActions: [tradeWater, drillWell]",
          "effects": [
            {
              "type": "irrigationCap",
              "fraction": 0.4,
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "tradeWater",
              "duration": "standing"
            },
            {
              "type": "lockAction",
              "action": "drillWell",
              "duration": "standing"
            },
            {
              "type": "sealBuilding",
              "building": "well",
              "duration": "standing"
            }
          ],
          "tilesLost": 6,
          "offer": false,
          "offerTiles": 0
        }
      ]
    },
    {
      "id": "Blight",
      "title": "Crop disease",
      "trigger": "A crop disease called blight is spreading through the valley. It comes from bad seed and spreads to nearby farms. It has already hit one of your crops. If that crop was growing in your fields, it died. You can't plant that crop again for two planting seasons.",
      "lobby": "Seed Trade Association",
      "lobbyAsk": -40,
      "policies": [
        {
          "pos": 80,
          "name": "Buy any seed, safe or not",
          "immediate": "You can now buy premium seed. It costs 50% more, and you harvest 30% more from it. But about one planting in eight has the disease and dies.",
          "drag": "None",
          "modifier": "unlockedActions: [premiumSeed]",
          "effects": [
            {
              "type": "unlockAction",
              "action": "premiumSeed",
              "seedMult": 1.5,
              "yieldMult": 1.3,
              "failOneIn": 8,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 40,
          "name": "Sellers may add a 'checked safe' label",
          "immediate": "Seed sellers hurry to get the 'checked safe' label. Buyers pay more for seed with the label. So soon almost all seed has the label, and it costs more.",
          "drag": "From now on, seed costs about a quarter more.",
          "dragLater": [
            {
              "when": "freeSeed",
              "text": ""
            }
          ],
          "modifier": "seedCostMult: 1.25",
          "effects": [
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "You pay the county to check seed",
          "immediate": "The county now checks your seed, so it's safe to replant sooner. You can plant your lost crop again after one planting season, not two.",
          "drag": "You pay a fee every time you plant. Checked seed costs about a quarter more. It is treated to stop the disease, so you harvest 10% less. To keep the disease out of the soil, you can't plant the same crop twice in a row on one plot. If you break that rule, you pay a fine.",
          "dragLater": [
            {
              "when": "freeSeed",
              "text": "You pay a fee every time you plant. Checked seed is treated to stop the disease, so you harvest 10% less."
            }
          ],
          "modifier": "recoverySeasons: 1; feePerPlanting; seedCostMult: 1.25; cropRotation; yieldMult: 0.9",
          "effects": [
            {
              "type": "recoverySeasons",
              "seasons": 1,
              "duration": "once"
            },
            {
              "type": "fee",
              "per": "planting",
              "duration": "standing"
            },
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            },
            {
              "type": "cropRotation",
              "duration": "standing"
            },
            {
              "type": "yieldMult",
              "mult": 0.9,
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -40,
          "name": "You need a permit and checked seed",
          "immediate": "Every farm's seed is checked, so the disease can't come back to your fields. You can plant your lost crop again right away.",
          "drag": "You pay a fee every time you plant. Checked seed costs about a quarter more. It is treated to stop the disease, so you harvest 10% less. You need a permit to plant. Get it at the council office the season before you plant. You can't plant the same crop twice in a row on one plot. If you plant without a permit, or plant the same crop twice in a row, you pay a fine.",
          "modifier": "recoverySeasons: 0; feePerPlanting; permitDelayTicks on plant; cropRotation; seedCostMult: 1.25; yieldMult: 0.9",
          "effects": [
            {
              "type": "recoverySeasons",
              "seasons": 0,
              "duration": "once"
            },
            {
              "type": "fee",
              "per": "planting",
              "duration": "standing"
            },
            {
              "type": "permitDelay",
              "on": "plant",
              "duration": "standing"
            },
            {
              "type": "cropRotation",
              "duration": "standing"
            },
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            },
            {
              "type": "yieldMult",
              "mult": 0.9,
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -80,
          "name": "A valley seed board picks your crops",
          "immediate": "All your seed is now free. Each season, the seed board chooses one crop for you to grow.",
          "drag": "The seed board decides what you grow. You harvest 20% less from every crop. If you plant any other crop, you pay a fine.",
          "modifier": "cropChoiceLocked: true; freeSeed: true",
          "effects": [
            {
              "type": "freeSeed",
              "duration": "standing"
            },
            {
              "type": "cropChoiceLocked",
              "duration": "standing"
            },
            {
              "type": "yieldMult",
              "mult": 0.8,
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        }
      ]
    },
    {
      "id": "Price crash",
      "title": "Prices drop",
      "trigger": "People across the country have less money to spend. Buyers are paying less for crops. For the next two seasons, you earn 40% less for everything you sell. Some farmers may lose their farms.",
      "lobby": "Farm Bureau",
      "lobbyAsk": -40,
      "policies": [
        {
          "pos": 80,
          "name": "Leave prices alone",
          "immediate": "None",
          "drag": "None",
          "modifier": "—",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 40,
          "name": "Let farmers agree on a price with buyers now",
          "immediate": "While prices are low, you can make a deal with buyers to get 85% of the normal price for the next four seasons. If prices go back up before the four seasons end, you still get only 85%.",
          "drag": "None",
          "modifier": "unlockedActions: [forwardContract]",
          "effects": [
            {
              "type": "unlockAction",
              "action": "forwardContract",
              "mult": 0.85,
              "seasons": 4,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Loans that farmers pay back later",
          "immediate": "You get a loan now. You pay it back over the next four seasons.",
          "drag": "None",
          "modifier": "cashNow; repayOverSeasons: 4",
          "effects": [
            {
              "type": "loan",
              "repayOverSeasons": 4,
              "duration": "once"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -40,
          "name": "A harvest tax pays to hold prices up",
          "immediate": "Your prices drop only 10%, not 40%. The valley relief fund pays for the difference.",
          "drag": "From now on, 10% of the coins from every harvest go into the valley relief fund.",
          "modifier": "priceFloorMult: 0.9 (vs 0.6); harvestTax: 0.10 → reliefFund",
          "effects": [
            {
              "type": "priceFloor",
              "mult": 0.9,
              "duration": "crisis"
            },
            {
              "type": "harvestTax",
              "rate": 0.1,
              "fund": "relief",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -80,
          "name": "The government buys crops at set prices",
          "immediate": "Prices stay where they were before the drop.",
          "drag": "You can sell only to the government, at a price that never goes up. Each season the government allows only a set number of sales, and that number changes every season. Sales over it earn no coins and don't count toward upgrades. Seed costs 50% more.",
          "dragLater": [
            {
              "when": "freeSeed",
              "text": "You can sell only to the government, at a price that never goes up. Each season the government allows only a set number of sales, and that number changes every season. Sales over it earn no coins and don't count toward upgrades."
            }
          ],
          "modifier": "priceFixed: preCrash; sellViaBoard: true; quota",
          "effects": [
            {
              "type": "priceFixed",
              "level": "preCrash",
              "duration": "standing"
            },
            {
              "type": "sellViaBoard",
              "duration": "standing"
            },
            {
              "type": "quota",
              "varies": true,
              "progress": false,
              "duration": "standing"
            },
            {
              "type": "seedCostMult",
              "mult": 1.5,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        }
      ]
    },
    {
      "id": "Eminent domain",
      "title": "Land for a dam",
      "trigger": "The county plans to build a dam that will create a lake. The lake will give towns down the river water all year. But the county wants land from your farm for the lake.",
      "lobby": "County Board",
      "lobbyAsk": -40,
      "policies": [
        {
          "pos": 80,
          "name": "The county builds only on its own land",
          "immediate": "None",
          "drag": "None",
          "modifier": "—",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 40,
          "name": "Buy only if the owner says yes",
          "immediate": "The county offers to buy 4 plots at the edge of your farm. It will pay 20% more than they're worth. You can say no.",
          "drag": "None",
          "modifier": "offerTiles: {count: 4, cashPerTile: 1.2×}",
          "effects": [
            {
              "type": "sellTiles",
              "count": 4,
              "selection": "edge",
              "cashPerTile": 1.2,
              "onAccept": true,
              "duration": "once"
            }
          ],
          "tilesLost": 0,
          "offer": true,
          "offerTiles": 4
        },
        {
          "pos": 0,
          "name": "Take the land, pay full price",
          "immediate": "The county takes 4 plots at the edge of your farm. It pays you full price. You can't say no.",
          "drag": "None",
          "modifier": "removeTiles: {count: 4, selection: edge, cashPerTile: 1.0×}",
          "effects": [
            {
              "type": "removeTiles",
              "count": 4,
              "selection": "edge",
              "cashPerTile": 1,
              "duration": "once"
            }
          ],
          "tilesLost": 4,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -40,
          "name": "Take the land, pay half price",
          "immediate": "The county takes 6 plots from all over your farm. It pays you half of what they're worth. Water from your fields runs into the new lake. To keep the lake clean, the county now has to approve what you build. It also decides what you plant. From now on, all seed is free.",
          "drag": "The county has to approve new buildings and upgrades. So they take one season longer to build. You need a permit to plant. Get it at the council office the season before you plant. Each season the county picks the one crop you may plant. All seed is free. You pay a fine if you plant anything else or plant without a permit.",
          "modifier": "removeTiles: {count: 6, selection: random, cashPerTile: 0.5×}; permitDelayTicks on plant; cropChoiceLocked: true; freeSeed: true",
          "effects": [
            {
              "type": "removeTiles",
              "count": 6,
              "selection": "random",
              "cashPerTile": 0.5,
              "duration": "once"
            },
            {
              "type": "buildDelay",
              "seasons": 1,
              "duration": "standing"
            },
            {
              "type": "permitDelay",
              "on": "plant",
              "duration": "standing"
            },
            {
              "type": "freeSeed",
              "duration": "standing"
            },
            {
              "type": "cropChoiceLocked",
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            }
          ],
          "tilesLost": 6,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -80,
          "name": "Take the best land, pay nothing",
          "immediate": "The county picks the land it wants. It takes your 8 best plots and pays you nothing. Water from the rest of your land runs into the new lake. So the county now decides what you plant on your land. From now on, all seed is free.",
          "drag": "The county limits building on your farm. You can't have more of any kind of building than you had when the rule passed. You can't build any kind you didn't have then. Trees don't count. You need a permit to plant. Get it at the council office the season before you plant. Each season the county picks the one crop you may plant. All seed is free. You pay a fine if you plant anything else or plant without a permit.",
          "modifier": "removeTiles: {count: 8, selection: mostProductive, cashPerTile: 0}; permitDelayTicks on plant; cropChoiceLocked: true; freeSeed: true",
          "effects": [
            {
              "type": "removeTiles",
              "count": 8,
              "selection": "mostProductive",
              "cashPerTile": 0,
              "duration": "once"
            },
            {
              "type": "buildingCap",
              "duration": "standing"
            },
            {
              "type": "permitDelay",
              "on": "plant",
              "duration": "standing"
            },
            {
              "type": "freeSeed",
              "duration": "standing"
            },
            {
              "type": "cropChoiceLocked",
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            }
          ],
          "tilesLost": 8,
          "offer": false,
          "offerTiles": 0
        }
      ],
      "note": "Survey stakes appear; no farm effect until a policy passes."
    },
    {
      "id": "Overproduction",
      "title": "Too much of one crop",
      "trigger": "There's now more of your top crop for sale than buyers want. Its price has dropped 25%. Other farmers blame you for their trouble selling crops. They want the council to act.",
      "lobby": "Growers' Association",
      "lobbyAsk": -40,
      "policies": [
        {
          "pos": 80,
          "name": "No new rules",
          "immediate": "None",
          "drag": "None",
          "modifier": "—",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 40,
          "name": "Farmers can choose to grow less together",
          "immediate": "A group of farmers offers you a deal. If every member grows less of the top crop, the price goes back up. Then you'd get 15% more for yours. In return, you must grow it on 5 plots or fewer. You can say no.",
          "drag": "You can grow your top crop on 5 plots at most. That's your part of the deal.",
          "dragCrop": "In this deal, your top crop is {crop}. It was your top crop when you took the deal.",
          "dragCrops": "In this deal, your top crops are {crops}. You took the deal for each one. Each crop has its own 5 plots.",
          "modifier": "offerCoop: {priceMult: 1.15, maxTilesPerCrop: {top: 5}}",
          "effects": [
            {
              "type": "priceMult",
              "crop": "top",
              "mult": 1.15,
              "onAccept": true,
              "duration": "standing"
            },
            {
              "type": "maxTilesPerCrop",
              "crop": "top",
              "tiles": 5,
              "onAccept": true,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": true,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "A fee for each top-crop plot over 5",
          "immediate": "You pay a fee for every plot of your top crop after the first 5. While more than 5 plots of it are planted, you have to wait a season to sell it.",
          "drag": "You keep paying the fee for every plot of your top crop after the first 5. While more than 5 plots of it are planted, you must wait a season to sell it.",
          "dragCrop": "In this rule, your top crop is {crop}. It was your top crop when the rule passed.",
          "dragCrops": "In this rule, your top crops are {crops}. Each was your top crop when the rule passed. Each crop has its own first 5 plots.",
          "modifier": "feePerTileAbove: 5; sellDelayTicks on excess",
          "effects": [
            {
              "type": "fee",
              "per": "tileAboveCap",
              "crop": "top",
              "cap": 5,
              "duration": "standing"
            },
            {
              "type": "sellDelay",
              "on": "excess",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -40,
          "name": "The farm office limits planting and sales",
          "immediate": "Your top crop is destroyed on every plot after the first 5. The county farm office now limits how much each farm sells, so every farm gets its turn. When the price drop ends, the office locks every crop at the normal price it has today.",
          "drag": "You can't grow your top crop on more than 5 plots. One plot in five must stay empty each season. Breaking either rule costs a fine. Each season the farm office lets you make 3 sales. With more than 6 plots, it lets you make about one for every two plots. Sales over that number earn nothing and don't count toward upgrades. Crop prices never go up when you improve your farm.",
          "dragCrop": "In this rule, your top crop is {crop}. It was your top crop when the rule passed.",
          "dragCrops": "In this rule, your top crops are {crops}. Each was your top crop when the rule passed. Each crop has its own 5 plots.",
          "modifier": "destroyCrop: {crop: top, aboveTiles: 5}; maxTilesPerCrop: {top: 5}; fallow: 0.2; quota (steady); priceFixed: current",
          "effects": [
            {
              "type": "destroyCrop",
              "crop": "top",
              "aboveTiles": 5,
              "duration": "once"
            },
            {
              "type": "maxTilesPerCrop",
              "crop": "top",
              "tiles": 5,
              "duration": "standing"
            },
            {
              "type": "fallow",
              "share": 0.2,
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            },
            {
              "type": "quota",
              "varies": false,
              "progress": false,
              "duration": "standing"
            },
            {
              "type": "priceFixed",
              "level": "current",
              "duration": "standing"
            }
          ],
          "tilesLost": 5,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -80,
          "name": "Ban the crop and take what's above average",
          "immediate": "Your top crop is banned. Every plot of it is destroyed.",
          "drag": "At every harvest, you get no higher price for a crop than the average farm in the valley does. Anything above that is taken. Crop prices never go up. Your buildings can't be upgraded. Each season the council sets a limit on how many sales you can make, and the limit changes each season. Sales over the limit earn nothing and don't count toward upgrades. Planting the banned crop costs a fine.",
          "dragCrop": "The banned crop is {crop}.",
          "modifier": "destroyCrop: {crop: top, aboveTiles: 0}; banCrops: [top]; confiscateAboveAvg: 1.0; quota; priceFixed: current",
          "effects": [
            {
              "type": "destroyCrop",
              "crop": "top",
              "aboveTiles": 0,
              "duration": "once"
            },
            {
              "type": "banCrop",
              "crop": "top",
              "duration": "standing"
            },
            {
              "type": "confiscateAboveAverage",
              "fraction": 1,
              "duration": "standing"
            },
            {
              "type": "freezeUpgrades",
              "duration": "standing"
            },
            {
              "type": "fine",
              "perPlanting": 3,
              "duration": "standing"
            },
            {
              "type": "quota",
              "varies": true,
              "progress": false,
              "duration": "standing"
            },
            {
              "type": "priceFixed",
              "level": "current",
              "duration": "standing"
            }
          ],
          "tilesLost": 10,
          "offer": false,
          "offerTiles": 0
        }
      ],
      "note": "In the real game, trigger off farm value above a threshold."
    }
  ],
  "cards": [
    {
      "id": "D-OBJ",
      "crisis": "Drought",
      "persona": "Objectivist",
      "key": "OBJ",
      "cardType": "Moral — rights",
      "premiseType": "moral_rights",
      "argument": "You have a right to your own water, just as you own your land. No one should be allowed to take that right from you. You should choose whether to sell your water or buy more.",
      "explicitShift": 10,
      "conclusionPos": 80
    },
    {
      "id": "D-LIB-P",
      "crisis": "Drought",
      "persona": "Libertarian",
      "key": "LIB-P",
      "cardType": "Practical — efficiency (silent on standard)",
      "premiseType": "practical",
      "argument": "Let every farm build a well and use it in a drought. Then a farm with a working well can water its crops even when no rain falls.",
      "explicitShift": 0,
      "conclusionPos": 40,
      "personaLabel": "Practical libertarian"
    },
    {
      "id": "D-LIB-M",
      "crisis": "Drought",
      "persona": "Libertarian",
      "key": "LIB-M",
      "cardType": "Moral — common good (explicit)",
      "premiseType": "moral_common_good",
      "argument": "A drought can hurt crops on big farms and small ones. Let every farm build its own well. When more crops get water, the whole valley has more food. That's best for everyone.",
      "explicitShift": -6,
      "conclusionPos": 40,
      "personaLabel": "Bleeding-heart libertarian"
    },
    {
      "id": "D-PRO-P",
      "crisis": "Drought",
      "persona": "Progressive",
      "key": "PRO-P",
      "cardType": "Practical — expertise",
      "premiseType": "practical",
      "argument": "Scientists know how much water each crop needs. Follow their plan: tax farms more when they use more water. That will give every farm a reason to use less.",
      "explicitShift": 0,
      "conclusionPos": -40
    },
    {
      "id": "D-PRO-M",
      "crisis": "Drought",
      "persona": "Progressive",
      "key": "PRO-M",
      "cardType": "Moral — positive right",
      "premiseType": "moral_positive_right",
      "argument": "Every farm family, rich or poor, has a right to enough water. Keep the first gallons each farm uses cheap. Make farms that use the most water pay the most.",
      "explicitShift": -7,
      "conclusionPos": -40
    },
    {
      "id": "D-SOC",
      "crisis": "Drought",
      "persona": "Socialist",
      "key": "SOC",
      "cardType": "Moral — collective justice",
      "premiseType": "moral_collective",
      "argument": "Water belongs to all of us. The whole valley comes first, so no farm should be allowed to buy or sell water. Give each farm water based on how much it needs.",
      "explicitShift": -10,
      "conclusionPos": -80
    },
    {
      "id": "B-OBJ",
      "crisis": "Blight",
      "persona": "Objectivist",
      "key": "OBJ",
      "cardType": "Moral — rights",
      "premiseType": "moral_rights",
      "argument": "You have a right to buy seed from any seller you trust. But if your seed spreads disease to a neighbor's crops, you should pay for the damage.",
      "explicitShift": 10,
      "conclusionPos": 80
    },
    {
      "id": "B-LIB-P",
      "crisis": "Blight",
      "persona": "Libertarian",
      "key": "LIB-P",
      "cardType": "Practical — efficiency (silent on standard)",
      "premiseType": "practical",
      "argument": "Buyers pay more for seed they trust. Let sellers add a 'checked safe' label. Sellers will want the label to win buyers, so safe seed will sell better than bad seed.",
      "explicitShift": 0,
      "conclusionPos": 40,
      "personaLabel": "Practical libertarian"
    },
    {
      "id": "B-LIB-M",
      "crisis": "Blight",
      "persona": "Libertarian",
      "key": "LIB-M",
      "cardType": "Moral — common good (explicit)",
      "premiseType": "moral_common_good",
      "argument": "Let sellers add a 'checked safe' label. Farmers can then spot safe seed and keep the valley's fields healthy. That's best for everyone.",
      "explicitShift": -6,
      "conclusionPos": 40,
      "personaLabel": "Bleeding-heart libertarian"
    },
    {
      "id": "B-PRO-P",
      "crisis": "Blight",
      "persona": "Progressive",
      "key": "PRO-P",
      "cardType": "Practical — expertise",
      "premiseType": "practical",
      "argument": "The county's seed experts can find the disease before it spreads. They say every farm's seed should be tested. Farms should also need a permit, or official permission, to plant.",
      "explicitShift": 0,
      "conclusionPos": -40
    },
    {
      "id": "B-PRO-M",
      "crisis": "Blight",
      "persona": "Progressive",
      "key": "PRO-M",
      "cardType": "Moral — positive right",
      "premiseType": "moral_positive_right",
      "argument": "Every farm family has a right to seed that won't make its crops sick. Test every farm's seed. Make farms get a permit, or official permission, before they plant.",
      "explicitShift": -7,
      "conclusionPos": -40
    },
    {
      "id": "B-SOC",
      "crisis": "Blight",
      "persona": "Socialist",
      "key": "SOC",
      "cardType": "Moral — collective justice",
      "premiseType": "moral_collective",
      "argument": "The food we grow belongs to all of us. The whole valley comes first. One seed board should give every farm the same free seed and decide what we plant.",
      "explicitShift": -10,
      "conclusionPos": -80
    },
    {
      "id": "P-OBJ",
      "crisis": "Price crash",
      "persona": "Objectivist",
      "key": "OBJ",
      "cardType": "Moral — rights",
      "premiseType": "moral_rights",
      "argument": "Your crops belong to you. You have a right to sell at a price you and a buyer agree on. The council should leave prices alone.",
      "explicitShift": 10,
      "conclusionPos": 80
    },
    {
      "id": "P-LIB-P",
      "crisis": "Price crash",
      "persona": "Libertarian",
      "key": "LIB-P",
      "cardType": "Practical — efficiency (silent on standard)",
      "premiseType": "practical",
      "argument": "Prices just fell 40%. Farms need a price they can count on to plan ahead. Let farmers agree on a price with buyers now, so they know what they'll earn for the next year.",
      "explicitShift": 0,
      "conclusionPos": 40,
      "personaLabel": "Practical libertarian"
    },
    {
      "id": "P-LIB-M",
      "crisis": "Price crash",
      "persona": "Libertarian",
      "key": "LIB-M",
      "cardType": "Moral — common good (explicit)",
      "premiseType": "moral_common_good",
      "argument": "When small farms close, the whole valley loses food and jobs. Let farmers agree on a steady price with buyers now. That's best for everyone.",
      "explicitShift": -6,
      "conclusionPos": 40,
      "personaLabel": "Bleeding-heart libertarian"
    },
    {
      "id": "P-PRO-P",
      "crisis": "Price crash",
      "persona": "Progressive",
      "key": "PRO-P",
      "cardType": "Practical — expertise",
      "premiseType": "practical",
      "argument": "The county's farm experts have a plan to save the most farms. Tax every harvest to help farmers get 90% of the old price.",
      "explicitShift": 0,
      "conclusionPos": -40
    },
    {
      "id": "P-PRO-M",
      "crisis": "Price crash",
      "persona": "Progressive",
      "key": "PRO-M",
      "cardType": "Moral — positive right",
      "premiseType": "moral_positive_right",
      "argument": "Every farmer has a right to enough money for food and a home, even in a bad year. Tax every harvest to keep crop prices from falling too far.",
      "explicitShift": -7,
      "conclusionPos": -40
    },
    {
      "id": "P-SOC",
      "crisis": "Price crash",
      "persona": "Socialist",
      "key": "SOC",
      "cardType": "Moral — collective justice",
      "premiseType": "moral_collective",
      "argument": "The whole valley comes first. The government should buy our crops at the price from before the drop. Then all farms get the same deal.",
      "explicitShift": -10,
      "conclusionPos": -80
    },
    {
      "id": "E-OBJ",
      "crisis": "Eminent domain",
      "persona": "Objectivist",
      "key": "OBJ",
      "cardType": "Moral — rights",
      "premiseType": "moral_rights",
      "argument": "You have a right to keep your land. The county can't take it just because it has a good reason. It should build on land it already owns.",
      "explicitShift": 10,
      "conclusionPos": 80
    },
    {
      "id": "E-LIB-P",
      "crisis": "Eminent domain",
      "persona": "Libertarian",
      "key": "LIB-P",
      "cardType": "Practical — efficiency (silent on standard)",
      "premiseType": "practical",
      "argument": "The county should buy only from owners who want to sell. Offer a little more than the land is worth. Owners will say yes faster, so work on the dam can start sooner.",
      "explicitShift": 0,
      "conclusionPos": 40,
      "personaLabel": "Practical libertarian"
    },
    {
      "id": "E-LIB-M",
      "crisis": "Eminent domain",
      "persona": "Libertarian",
      "key": "LIB-M",
      "cardType": "Moral — common good (explicit)",
      "premiseType": "moral_common_good",
      "argument": "The valley needs the lake, but it also needs its farms. The county should buy only from owners who want to sell. That's best for everyone.",
      "explicitShift": -6,
      "conclusionPos": 40,
      "personaLabel": "Bleeding-heart libertarian"
    },
    {
      "id": "E-PRO-P",
      "crisis": "Eminent domain",
      "persona": "Progressive",
      "key": "PRO-P",
      "cardType": "Practical — expertise",
      "premiseType": "practical",
      "argument": "The county's engineers have worked out which land the lake needs and what to pay. Follow their plan: take that land and pay the owners half its value.",
      "explicitShift": 0,
      "conclusionPos": -40
    },
    {
      "id": "E-PRO-M",
      "crisis": "Eminent domain",
      "persona": "Progressive",
      "key": "PRO-M",
      "cardType": "Moral — positive right",
      "premiseType": "moral_positive_right",
      "argument": "Every family down the river has a right to water all year. The county should take the land needed for the lake. Pay the owners half what their land is worth.",
      "explicitShift": -7,
      "conclusionPos": -40
    },
    {
      "id": "E-SOC",
      "crisis": "Eminent domain",
      "persona": "Socialist",
      "key": "SOC",
      "cardType": "Moral — collective justice",
      "premiseType": "moral_collective",
      "argument": "The land belongs to all of us, not just the family that farms it. The whole valley comes first. The county should take the best land for the lake and pay nothing.",
      "explicitShift": -10,
      "conclusionPos": -80
    },
    {
      "id": "O-OBJ",
      "crisis": "Overproduction",
      "persona": "Objectivist",
      "key": "OBJ",
      "cardType": "Moral — rights",
      "premiseType": "moral_rights",
      "argument": "Your land and crops belong to you. You have a right to grow and sell as much as you want. The council should make no new rules.",
      "explicitShift": 10,
      "conclusionPos": 80
    },
    {
      "id": "O-LIB-P",
      "crisis": "Overproduction",
      "persona": "Libertarian",
      "key": "LIB-P",
      "cardType": "Practical — efficiency (silent on standard)",
      "premiseType": "practical",
      "argument": "Growing less of this crop will push its price back up. Let farmers choose to team up and grow less. They can earn 15% more for the crop they sell.",
      "explicitShift": 0,
      "conclusionPos": 40,
      "personaLabel": "Practical libertarian"
    },
    {
      "id": "O-LIB-M",
      "crisis": "Overproduction",
      "persona": "Libertarian",
      "key": "LIB-M",
      "cardType": "Moral — common good (explicit)",
      "premiseType": "moral_common_good",
      "argument": "The whole valley does better when farms stay open. Let farmers choose to join a group that grows less of this crop for a better price. That's best for everyone.",
      "explicitShift": -6,
      "conclusionPos": 40,
      "personaLabel": "Bleeding-heart libertarian"
    },
    {
      "id": "O-PRO-P",
      "crisis": "Overproduction",
      "persona": "Progressive",
      "key": "PRO-P",
      "cardType": "Practical — expertise",
      "premiseType": "practical",
      "argument": "The county's farm experts know how much food people buy. Let them set limits on how much each farm plants and sells. That will keep prices steady.",
      "explicitShift": 0,
      "conclusionPos": -40
    },
    {
      "id": "O-PRO-M",
      "crisis": "Overproduction",
      "persona": "Progressive",
      "key": "PRO-M",
      "cardType": "Moral — positive right",
      "premiseType": "moral_positive_right",
      "argument": "Every farm family has a right to earn enough to live on. Limit how much each farm plants and sells. Then every farm gets a turn to sell.",
      "explicitShift": -7,
      "conclusionPos": -40
    },
    {
      "id": "O-SOC",
      "crisis": "Overproduction",
      "persona": "Socialist",
      "key": "SOC",
      "cardType": "Moral — collective justice",
      "premiseType": "moral_collective",
      "argument": "The whole valley comes first. Ban this crop. When a farm earns more for a crop than the average farm, the valley should take the extra money.",
      "explicitShift": -10,
      "conclusionPos": -80
    }
  ],
  "strings": {
    "crisisHeading": "Crisis {n} of {total}: {title}",
    "facedBefore": "This has happened before. Last time, the council chose: {policy}.",
    "farmHeading": "Your farm",
    "tilesRemaining": "Tiles left",
    "tilesTaken": "Taken by the council",
    "tilesSold": "Sold",
    "farmGone": "Your farm is gone. Every tile has been taken or sold. The council still meets, though, and its mood keeps shifting.",
    "standingHeading": "Rules you still have to follow",
    "standingNone": "None yet.",
    "noImmediate": "Nothing changes for you right now.",
    "handHeading": "What do you say to the council?",
    "handHint": "Pick the argument you agree with most.",
    "revealOpposition": "Someone else argued for more control:",
    "revealOppositionAlly": "Someone else also argued for more control:",
    "argumentType": "{persona} · {type}",
    "axisControl": "← more control",
    "axisFreedom": "more freedom →",
    "legendNow": "The shaded part shows the ideas the council is open to right now. Anything outside it sounds too extreme to them. The dot shows where the council's mood is.",
    "legendBefore": "The shaded part shows the ideas the council was open to before this meeting. The dashed part shows the ideas it is open to now.",
    "decidedBefore": "The council voted before its mood moved.",
    "decidedAfter": "The council voted after its mood moved.",
    "markerAsked": "▼ asked for",
    "markerPassed": "▲ passed",
    "legendAsked": "▼ Asked for: {policy}.",
    "legendPassed": "▲ The council passed: {policy}.",
    "amountFreedom": "{n} {points} toward freedom",
    "amountControl": "{n} {points} toward control",
    "point": "point",
    "points": "points",
    "positionLean": "leans {amount} overall",
    "positionCenter": "sits right in the middle",
    "premiseLabel": {
      "moral_rights": "Your rights",
      "practical": "What works",
      "moral_common_good": "What's best for everyone",
      "moral_positive_right": "Everyone is owed the basics",
      "moral_collective": "The group comes first"
    },
    "answer": {
      "moral_rights": "You stood up for your rights. You said the choice is yours to make. The council heard both sides, and you won that argument.",
      "practical": "You showed your plan would work. But you never said why it was right. So the council heard only one argument about right and wrong. It was the one for more control.",
      "moral_common_good": "You argued about what's best for everyone. The other side said more control is best for the whole valley. So your own idea helped their side.",
      "moral_positive_right": "You argued for more control yourself.",
      "moral_collective": "You argued for more control yourself."
    },
    "answerPast": {
      "moral_rights": "You stood up for your rights.",
      "practical": "You said your plan would work. But you never said why it was right.",
      "moral_common_good": "You argued about what's best for everyone. That argument helped the other side.",
      "moral_positive_right": "You argued for more control yourself.",
      "moral_collective": "You argued for more control yourself."
    },
    "oppositionAnswered": "The other side",
    "oppositionUnanswered": "The other side, which no one answered,",
    "oppositionAlly": "The other argument",
    "shiftMine": "Your argument moved the council {amount}.",
    "shiftMineNone": "Your argument didn't move the council either way.",
    "shiftOpp": "{oppLabel} moved the council {amount}.",
    "shiftNet": "In total, the council's mood moved {amount}. Now it {position}.",
    "shiftNetNone": "In total, the council's mood didn't move. It still {position}.",
    "shiftMood": "The council's mood moved {amount}. Now it {position}.",
    "proposalIn": "You asked for: {policy}. The council was open to it, so it passed.",
    "proposalOut": "You asked for: {policy}. The council thought that went too far. So it passed the closest idea it was open to: {enacted}.",
    "lobbyIn": "The {lobby} asked for: {policy}. The council was open to it, so they got it.",
    "lobbyOut": "The {lobby} asked for: {policy}. The council thought that went too far. So it gave them the closest thing it would accept: {enacted}.",
    "centerLine": "The council's mood is closest to this policy, so it passed: {policy}.",
    "attribution": "The council stopped being open to that idea back in crisis {k} ({title}), when its mood moved. That's when you said: “{argument}” {tail}",
    "attributionStart": "The council hasn't been open to that idea at any point in this game.",
    "attributionNow": "The arguments at this meeting moved the council away from that idea. {tail}",
    "centerMoved": "In crisis {k} ({title}), the council's mood moved over to this policy: {policy}. That's when you said: “{argument}” {tail}",
    "centerHeld": "Since crisis {k} ({title}), the council's mood has been closest to this policy: {policy}. That's when you said: “{argument}” {tail}",
    "centerStart": "Since the game started, the council's mood has been closest to this policy: {policy}.",
    "immediateHeading": "What happens to you",
    "offerAccepted": "You took the deal.",
    "offerDeclined": "You said no to the deal.",
    "reportHeading": "How your game went",
    "reportTrajectory": "How the council's mood changed",
    "reportTrajectoryKey": "Each grey line is a policy. When the mood crosses a dashed line, the council starts leaning toward the next policy.",
    "reportYourRun": "Your game",
    "reportCounterfactual": "Same crises, standing up for your rights every time",
    "reportSideBySide": "Your game next to the rights-every-time game",
    "reportPassed": "Times the request passed as asked",
    "reportTaken": "Tiles taken by the council",
    "reportSold": "Tiles sold",
    "reportFinal": "Where the council's mood ended up",
    "rightsNeeded": "Rights arguments it would take to get the freer choices back",
    "rightsNeverEnough": "Never. A rights argument isn't strong enough to beat the other side.",
    "reportOffersNote": "In the rights-every-time game, every deal is accepted."
  }
};
