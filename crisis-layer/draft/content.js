window.CONTENT = {
  "_draft": "Draft for the crisis simulator only: the seven-step policy spectrum and shared council mood. The farm game reads ../content.json, not this file. Regenerate content.js after editing: node -e \"const c=require('./content.json');require('fs').writeFileSync('content.js','window.CONTENT = '+JSON.stringify(c,null,2)+';\\n')\"",
  "params": {
    "startCenter": 50,
    "halfWidth": 40,
    "oppositionShift": 0,
    "spacing": 30,
    "extreme": 90,
    "runOrder": [
      "Drought",
      "Blight",
      "Overproduction",
      "Drought",
      "Overproduction"
    ],
    "farmTiles": 24,
    "handKeys": [
      "LIB-M",
      "PRO-M",
      "SOC",
      "OBJ"
    ],
    "proposalOrder": "shiftThenResolve",
    "firstMeetingYear": 2,
    "yearsBetweenMeetings": 4,
    "pullToAsk": true,
    "rightsAnswerOtherSide": true,
    "crisisRules": "replace"
  },
  "crises": [
    {
      "id": "Drought",
      "title": "Drought",
      "trigger": "The creek is drying up. Corn, tomatoes, and pumpkins that go dry sell for half price. Anyone can dig a well for 180 coins, even in the first season with no crops. A well gives 30 units of water each season. One unit waters one regular plot. A thirsty crop needs 2 units. You can sell spare water for 1 coin per unit, delivery included. Should people who sell water help pay the bills of people who buy it?",
      "lobby": "Valley Water Users' Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Free trade",
          "immediate": "You own the well you dug. You choose how much water to use and how much to sell. If you sell 8 units, you pay 0 coins in water tax and keep all 8 coins. If you buy 8 units, you pay all 8 coins.",
          "drag": "None",
          "modifier": "Private wells. Buyers pay 1 coin per unit. Sellers keep what buyers pay.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Help buyers who earned less",
          "immediate": "This water tax lasts four seasons. At End Turn, add up all the water you sold that season to find your water tax. To get help, you must buy water, sell none that season, and have sold less than 100 coins’ worth of crops in the last four seasons. Small purchases in seasons when you qualify count toward your next coin off.",
          "drag": "None",
          "modifier": "For every 8 units you sell, you pay 1 coin. For every 8 units you buy, the fund pays 1 coin if you sell no water that season and your crop sales were under 100 coins in the last four seasons.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 1,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterHelp",
              "coinsPerBatch": 1,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true,
              "lookbackSeasons": 4,
              "salesBelow": 100,
              "incomeSources": [
                "harvestSales"
              ]
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "What 8 units of water cost you"
        },
        {
          "pos": 30,
          "name": "Help every buyer",
          "immediate": "This water tax lasts four seasons. At End Turn, add up all the water you sold that season to find your water tax. You can get help if you buy water and sell none that season, however much you earned from crops. Small purchases in seasons when you qualify count toward your next coin off.",
          "drag": "None",
          "modifier": "For every 8 units you sell, you pay 1 coin. For every 8 units you buy, the fund pays 1 coin if you sell no water that season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 1,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterHelp",
              "coinsPerBatch": 1,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "What 8 units of water cost you"
        },
        {
          "pos": 0,
          "name": "Pay more of the bill",
          "immediate": "This water tax lasts four seasons. At End Turn, add up all the water you sold that season to find your water tax. You can get help if you buy water and sell none that season, however much you earned from crops. Small purchases in seasons when you qualify count toward your next coin off.",
          "drag": "None",
          "modifier": "For every 8 units you sell, you pay 2 coins. For every 8 units you buy, the fund pays 2 coins if you sell no water that season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 2,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterHelp",
              "coinsPerBatch": 2,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "What 8 units of water cost you"
        },
        {
          "pos": -30,
          "name": "Pay a bigger share",
          "immediate": "This water tax lasts four seasons. At End Turn, add up all the water you sold that season to find your water tax. You can get help if you buy water and sell none that season, however much you earned from crops. Small purchases in seasons when you qualify count toward your next coin off.",
          "drag": "None",
          "modifier": "For every 8 units you sell, you pay 3 coins. For every 8 units you buy, the fund pays 3 coins if you sell no water that season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 3,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterHelp",
              "coinsPerBatch": 3,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "What 8 units of water cost you"
        },
        {
          "pos": -60,
          "name": "Pay half the bill",
          "immediate": "This water tax lasts four seasons. At End Turn, add up all the water you sold that season to find your water tax. You can get help if you buy water and sell none that season, however much you earned from crops. Small purchases in seasons when you qualify count toward your next coin off.",
          "drag": "None",
          "modifier": "For every 8 units you sell, you pay 4 coins. For every 8 units you buy, the fund pays 4 coins if you sell no water that season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 4,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterHelp",
              "coinsPerBatch": 4,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "What 8 units of water cost you"
        },
        {
          "pos": -90,
          "name": "The town takes the wells",
          "immediate": "The town takes your well and pays you 0 coins for it. It owns new wells too. You can no longer buy or sell well water. The council decides who gets water. You pay 0 coins for your share. It keeps about 2 out of 5 thirsty crops alive. Those crops sell for half price.",
          "drag": "The council owns all the wells, even new ones. It gives water to the farms it thinks need it most. Your share reaches about 2 out of 5 thirsty crops. You cannot buy more or sell any water.",
          "modifier": "The council takes existing and new wells without paying their owners. It ends private water sales and gives out water by need.",
          "effects": [
            {
              "type": "transferWellOwnership",
              "owner": "board",
              "compensation": 0,
              "duration": "standing"
            },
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
              "type": "sealBuilding",
              "building": "well",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "endedText": "Each well goes back to the owner of the land it stands on, even if it was dug while the council owned the wells. You can use your water and sell it under the new rule."
        }
      ],
      "waterMarket": {
        "wellCost": 180,
        "unitsPerLevelPerSeason": 30,
        "deliveredPricePerUnit": 1,
        "unitsPerRegularPlot": 1,
        "unitsPerThirstyPlot": 2
      },
      "townFarmResult": "The town still owns your farm. Any water the farm buys or sells is for the town’s account. The new rule decides who controls the wells and how water bills are paid."
    },
    {
      "id": "Blight",
      "title": "Crop disease",
      "trigger": "A crop disease called blight has hit the valley. Say you planted 5 tomato plots. If your tomatoes stay healthy, they sell for 105 coins. After 45 coins for seed, you have 60 coins of profit. If blight hits your tomatoes, the plants die. You earn 0 coins from them. You keep all 5 plots. You can plant tomatoes again the next time they are in season. New seed costs 9 coins per plot, or 45 coins for all five. What should the council do?",
      "lobby": "Seed Trade Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Let families choose whether and how to help",
          "immediate": "If your crop stays healthy, you pay 0 coins in relief tax. You choose whether to help a neighbor and how. If blight kills your crop, you get 0 coins from the town. You can use savings or gifts to buy seed.",
          "drag": "None",
          "modifier": "Families choose whether to give seed or coins. There is no blight tax or town check.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you keep all 60 coins of profit. If blight kills them, a gift of 9 coins would buy seed for 1 plot. Seed for all 5 costs 45 coins."
        },
        {
          "pos": 60,
          "name": "Start a small fund",
          "immediate": "If your crop stays healthy, you pay 5 of every 100 coins of this turn’s crop profit when you press End Turn. This rule lasts four seasons. Crop profit is what you earned from the crops you sold after paying their growing costs. If you have no crop profit, you pay 0. If blight hits your crop, you pay 0 and get one check for up to 9 coins. Your check can’t be bigger than the crop you lost was worth.",
          "drag": "None",
          "modifier": "For four seasons, a healthy farm pays 5% of that turn’s crop profit at End Turn. A farm hit by blight pays 0 and gets one check of up to 9 coins to help cover its own loss.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 5,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "oncePerOutbreak",
              "cap": "actualCropLoss",
              "label": "Blight relief fund",
              "checkCoins": 9
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots"
        },
        {
          "pos": 30,
          "name": "Help plant two plots",
          "immediate": "If your crop stays healthy, you pay 10 of every 100 coins of this turn’s crop profit when you press End Turn. This rule lasts four seasons. Crop profit is what you earned from the crops you sold after paying their growing costs. If you have no crop profit, you pay 0. If blight hits your crop, you pay 0 and get one check for up to 18 coins. Your check can’t be bigger than the crop you lost was worth.",
          "drag": "None",
          "modifier": "For four seasons, a healthy farm pays 10% of that turn’s crop profit at End Turn. A farm hit by blight pays 0 and gets one check of up to 18 coins to help cover its own loss.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 10,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "oncePerOutbreak",
              "cap": "actualCropLoss",
              "label": "Blight relief fund",
              "checkCoins": 18
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots"
        },
        {
          "pos": 0,
          "name": "Help plant four plots",
          "immediate": "If your crop stays healthy, you pay 20 of every 100 coins of this turn’s crop profit when you press End Turn. This rule lasts four seasons. Crop profit is what you earned from the crops you sold after paying their growing costs. If you have no crop profit, you pay 0. If blight hits your crop, you pay 0 and get one check for up to 36 coins. Your check can’t be bigger than the crop you lost was worth.",
          "drag": "None",
          "modifier": "For four seasons, a healthy farm pays 20% of that turn’s crop profit at End Turn. A farm hit by blight pays 0 and gets one check of up to 36 coins to help cover its own loss.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 20,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "oncePerOutbreak",
              "cap": "actualCropLoss",
              "label": "Blight relief fund",
              "checkCoins": 36
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots"
        },
        {
          "pos": -30,
          "name": "Cover the whole seed bill",
          "immediate": "If your crop stays healthy, you pay 30 of every 100 coins of this turn’s crop profit when you press End Turn. This rule lasts four seasons. Crop profit is what you earned from the crops you sold after paying their growing costs. If you have no crop profit, you pay 0. If blight hits your crop, you pay 0 and get one check for up to 54 coins. Your check can’t be bigger than the crop you lost was worth.",
          "drag": "None",
          "modifier": "For four seasons, a healthy farm pays 30% of that turn’s crop profit at End Turn. A farm hit by blight pays 0 and gets one check of up to 54 coins to help cover its own loss.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 30,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "oncePerOutbreak",
              "cap": "actualCropLoss",
              "label": "Blight relief fund",
              "checkCoins": 54
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots"
        },
        {
          "pos": -60,
          "name": "Take half the profit",
          "immediate": "If your crop stays healthy, you pay half of this turn’s crop profit when you press End Turn. This rule lasts four seasons. Crop profit is what you earned from the crops you sold after paying their growing costs. If you have no crop profit, you pay 0. If blight hits your crop, you pay 0 and get one check for up to 90 coins. Your check can’t be bigger than the crop you lost was worth.",
          "drag": "None",
          "modifier": "For four seasons, a healthy farm pays 50% of that turn’s crop profit at End Turn. A farm hit by blight pays 0 and gets one check of up to 90 coins to help cover its own loss.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 50,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "oncePerOutbreak",
              "cap": "actualCropLoss",
              "label": "Blight relief fund",
              "checkCoins": 90
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots"
        },
        {
          "pos": -90,
          "name": "The town runs planting",
          "immediate": "The council gives you seed and picks what you can plant. It takes 1 out of every 5 baskets you grow and gives food to families that need it. If blight kills your crop, you get no cash check. The council decides what seed and food you get.",
          "drag": "The board supplies the seed, chooses the crop each season, and takes 1 in 5 baskets from each harvest to share by need.",
          "modifier": "The board controls seed and crop choice, collects one fifth of each harvest in food, and gives it out by need.",
          "effects": [
            {
              "type": "cropChoiceLocked",
              "duration": "standing"
            },
            {
              "type": "boardHarvestShare",
              "fraction": 0.2,
              "distribution": "byNeed",
              "duration": "standing"
            },
            {
              "type": "boardSuppliesSeed",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes sell for 105 coins, you give the council tomatoes worth 21 coins. If blight kills the tomatoes, you keep your plots. You can plant tomatoes in their next season if the council gives you tomato seed."
        }
      ],
      "replantDelaySeasons": 0,
      "blightExample": {
        "plotsPerFarm": 5,
        "salePerPlot": 21,
        "seedPerPlot": 9
      },
      "townFarmResult": "The town still owns your farm and its harvest. If this farm owes money to a relief fund, the town pays it. Any help for lost crops goes to the town-run farm."
    },
    {
      "id": "Overproduction",
      "title": "Too much of one crop",
      "trigger": "Corn used to sell for 4 coins a basket. So many farms grew corn this fall that buyers can get a basket for 3 coins. Rent still costs just as much. Some families sell every basket and still come up short. Should farms pay a tax on corn profit so every farm gets a check? Corn profit is what’s left after paying for seed, water, and bills like rent.",
      "lobby": "Growers' Association",
      "lobbyAsk": -30,
      "note": "The price drop and the fund apply to corn this fall. The other crops keep their usual prices.",
      "policies": [
        {
          "pos": 90,
          "name": "Let each family choose whether and how to help",
          "immediate": "Your family keeps what it earns from corn. You pay 0 coins in corn tax and get 0 coins from the town. You choose whether to help a neighbor and how.",
          "drag": "None",
          "modifier": "Corn stays at 3 coins a basket this fall. There is no corn tax or check. Families may help each other.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Tax 5 of every 100 coins of corn profit",
          "immediate": "This fall, you pay 5 of every 100 coins of corn profit into the corn fund. If your corn money just covers your bills or leaves you short, you pay 0 coins in corn tax. The fund sends each farm a check for 1 coin, even if it paid the tax.",
          "drag": "None",
          "modifier": "The tax is 5% of corn profit this fall. The check is 1 coin per farm.",
          "effects": [
            {
              "type": "cornProfitFund",
              "pct": 5,
              "seasons": 1,
              "base": "positiveCornProfit",
              "recipients": "allFarms",
              "distribution": "equalPerFarm",
              "label": "Corn fund",
              "checkCoins": 1
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 30,
          "name": "Tax 10 of every 100 coins of corn profit",
          "immediate": "This fall, you pay 10 of every 100 coins of corn profit into the corn fund. If your corn money just covers your bills or leaves you short, you pay 0 coins in corn tax. The fund sends each farm a check for 2 coins, even if it paid the tax.",
          "drag": "None",
          "modifier": "The tax is 10% of corn profit this fall. The check is 2 coins per farm.",
          "effects": [
            {
              "type": "cornProfitFund",
              "pct": 10,
              "seasons": 1,
              "base": "positiveCornProfit",
              "recipients": "allFarms",
              "distribution": "equalPerFarm",
              "label": "Corn fund",
              "checkCoins": 2
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Tax 20 of every 100 coins of corn profit",
          "immediate": "This fall, you pay 20 of every 100 coins of corn profit into the corn fund. If your corn money just covers your bills or leaves you short, you pay 0 coins in corn tax. The fund sends each farm a check for 4 coins, even if it paid the tax.",
          "drag": "None",
          "modifier": "The tax is 20% of corn profit this fall. The check is 4 coins per farm.",
          "effects": [
            {
              "type": "cornProfitFund",
              "pct": 20,
              "seasons": 1,
              "base": "positiveCornProfit",
              "recipients": "allFarms",
              "distribution": "equalPerFarm",
              "label": "Corn fund",
              "checkCoins": 4
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -30,
          "name": "Tax 30 of every 100 coins of corn profit",
          "immediate": "This fall, you pay 30 of every 100 coins of corn profit into the corn fund. If your corn money just covers your bills or leaves you short, you pay 0 coins in corn tax. The fund sends each farm a check for 6 coins, even if it paid the tax.",
          "drag": "None",
          "modifier": "The tax is 30% of corn profit this fall. The check is 6 coins per farm.",
          "effects": [
            {
              "type": "cornProfitFund",
              "pct": 30,
              "seasons": 1,
              "base": "positiveCornProfit",
              "recipients": "allFarms",
              "distribution": "equalPerFarm",
              "label": "Corn fund",
              "checkCoins": 6
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -60,
          "name": "Tax half the corn profit for equal checks",
          "immediate": "This fall, you pay half your corn profit into the corn fund. If your corn money just covers your bills or leaves you short, you pay 0 coins in corn tax. The fund sends each farm a check for 10 coins, even if it paid the tax.",
          "drag": "None",
          "modifier": "The tax is 50% of corn profit this fall. The check is 10 coins per farm.",
          "effects": [
            {
              "type": "cornProfitFund",
              "pct": 50,
              "seasons": 1,
              "base": "positiveCornProfit",
              "recipients": "allFarms",
              "distribution": "equalPerFarm",
              "label": "Corn fund",
              "checkCoins": 10
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -90,
          "name": "The town takes all the farms",
          "immediate": "The town takes all the farms and pays the owners 0 coins. The council runs the farms together and gives food to the families that need it most. When the town sells corn, it keeps the money.",
          "drag": "The town owns your farm. The council chooses what to plant, what to sell, and who gets the food. The town gets the money from crop sales.",
          "modifier": "The town owns all the farms. The council chooses what to plant, what to sell, and who gets the harvest.",
          "effects": [
            {
              "type": "transferFarmOwnership",
              "owner": "town",
              "compensation": 0,
              "duration": "standing"
            },
            {
              "type": "cropChoiceLocked",
              "duration": "standing"
            },
            {
              "type": "collectiveHarvest",
              "fraction": 1,
              "salesDecidedBy": "town",
              "saleIncomeTo": "town",
              "distribution": "byNeed",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "endedText": "Your family owns its farm again. The town no longer takes your whole harvest."
        }
      ],
      "cornFundExample": {
        "profit": 80,
        "short": 4
      }
    }
  ],
  "cards": [
    {
      "id": "D-OBJ",
      "crisis": "Drought",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — self-interest and rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "If I spend 180 coins to dig a well, I have a right to that well and what I earn from it. Let me use my water or sell it to a neighbor with no water tax."
    },
    {
      "id": "D-LIB-M",
      "crisis": "Drought",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "moral_safety_net",
      "cardType": "Moral and practical — help and freedom to earn",
      "explicitShift": -11,
      "conclusionPos": 60,
      "argument": "We should help neighbors buy water and keep the tax small so people still have a reason to dig wells. Let sellers pay 1 of every 8 coins from water sales to help buyers who earned less from crops."
    },
    {
      "id": "D-PRO-M",
      "crisis": "Drought",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Warren",
      "premiseType": "moral_wealth_gap",
      "cardType": "Moral — helping neighbors and narrowing the gap",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "It bothers me that a drought can make one family rich from selling water while the family next door can barely buy it. Let’s tax water sales at 50% so the fund pays half the bill for families that buy water and sell none."
    },
    {
      "id": "D-SOC",
      "crisis": "Drought",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — one plan for all the farms",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "Every farm needs water, so the wells should belong to all of us. Let the town take every well without paying its owner and give the water to the farms that need it most."
    },
    {
      "id": "B-OBJ",
      "crisis": "Blight",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — self-interest and rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "If my crop stays healthy, I have the right to save its profit for my own family. Skip the blight tax and let me choose whether and how to help a neighbor replant."
    },
    {
      "id": "B-LIB-M",
      "crisis": "Blight",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "moral_safety_net",
      "cardType": "Moral and practical — help and freedom to earn",
      "explicitShift": -11,
      "conclusionPos": 60,
      "argument": "We should help neighbors buy seed, and growing a healthy crop should still pay. Let healthy farms pay 5% of their crop profit so each farm hit by blight can get up to 9 coins."
    },
    {
      "id": "B-PRO-M",
      "crisis": "Blight",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Warren",
      "premiseType": "moral_wealth_gap",
      "cardType": "Moral — helping neighbors and narrowing the gap",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "Why should one farm get so far ahead just because blight missed its fields and struck the farm next door? Let healthy farms pay half their crop profit so each farm hit by blight can get up to 90 coins."
    },
    {
      "id": "B-SOC",
      "crisis": "Blight",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — one plan for all the farms",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "When blight ruins your crop, the whole town loses part of its harvest. What our town needs should come before what I want to plant in my field. Let the town supply the seed, choose what we plant, and take 1 in 5 baskets for families in need."
    },
    {
      "id": "O-OBJ",
      "crisis": "Overproduction",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — self-interest and rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "I grew this corn to pay my bills and build the farm I want. Skip the corn tax and let me choose whether to use what I earned to help a neighbor pay rent."
    },
    {
      "id": "O-LIB-M",
      "crisis": "Overproduction",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "moral_safety_net",
      "cardType": "Moral and practical — help and freedom to earn",
      "explicitShift": 11,
      "conclusionPos": 60,
      "argument": "We should help neighbors with rent and leave farmers enough of what they earn to try a crop that sells better. Let’s tax corn profit at 5% this fall and send every farm a 1-coin check."
    },
    {
      "id": "O-PRO-M",
      "crisis": "Overproduction",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Warren",
      "premiseType": "moral_wealth_gap",
      "cardType": "Moral — helping neighbors and narrowing the gap",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "It seems unfair that one family can pile up coins while another sells every basket and still owes rent. Let’s tax corn profit at 50% this fall and send every farm a 10-coin check."
    },
    {
      "id": "O-SOC",
      "crisis": "Overproduction",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — one plan for all the farms",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "When we have too much corn, I can win your buyers by charging less. Then you cut your price, and we both earn less per basket. We should run the farms together and grow what the town needs. Let the town take all the farms without paying their owners and give each family the food it needs."
    }
  ],
  "strings": {
    "crisisHeading": "Crisis {n}: {title}",
    "facedBefore": "This crisis has happened before. Last time, the council passed: {policy}.",
    "farmHeading": "Your farm",
    "tilesRemaining": "Farm plots",
    "standingHeading": "Rules from past crises you still have to follow",
    "standingNone": "None yet.",
    "noImmediate": "Nothing changes for you right now.",
    "handHeading": "What do you say to the council?",
    "handHint": "Pick the argument you would make. The council votes before you work on your farm this turn.",
    "revealOpposition": "The other side argued for more government control:",
    "argumentType": "{persona} · {type}",
    "axisControl": "← Communism (0)",
    "axisFreedom": "Laissez-faire capitalism (100) →",
    "legendNow": "The shaded part shows what the council is open to today. Its mood carries over to every crisis. A new water rule still needs a drought vote.",
    "legendBefore": "The shaded part shows what the council was open to before this meeting. The dashed part shows what it is open to now. This mood carries over to every crisis.",
    "decidedBefore": "The council voted before its mood moved.",
    "decidedAfter": "The council voted after its mood moved.",
    "markerAsked": "▼ asked for",
    "markerPassed": "▲ passed",
    "legendAsked": "▼ Asked for: {policy}.",
    "legendPassed": "▲ The council passed: {policy}.",
    "amountFreedom": "{n} {points} toward capitalism",
    "amountControl": "{n} {points} toward communism",
    "point": "point",
    "points": "points",
    "positionLean": "sits {amount} from the middle",
    "positionCenter": "sits right in the middle",
    "premiseLabel": {
      "moral_rights": "What I earn is mine",
      "moral_common_good": "What's best for everyone",
      "moral_positive_right": "Everyone is owed the basics",
      "moral_collective": "One plan for all the farms",
      "moral_safety_net": "Help neighbors and keep work worth doing",
      "moral_wealth_gap": "Close the gap between farms"
    },
    "answer": {
      "moral_rights": "You said farmers have a right to build the life they want and keep what they earn. Each family gets to choose whether and how to help.",
      "moral_common_good": "You argued about what's best for everyone. The other side said more government control is best for the whole valley. So the other side won the argument with the same reason you gave.",
      "moral_positive_right": "You argued for more government control yourself.",
      "moral_collective": "You said the town should make one plan for all the farms. Each farm should follow that plan, even when its family would choose something else.",
      "moral_safety_net": "You said neighbors should help each other through hard times. You wanted a small tax so farmers still have a reason to do the work and earn the coins.",
      "moral_wealth_gap": "You said it was unfair for some farms to pull so far ahead while others struggled. You wanted a tax to close that gap and help those neighbors."
    },
    "answerPast": {
      "moral_rights": "You said each family has a right to keep what it earns and choose whether to share.",
      "moral_common_good": "You argued about what's best for everyone. But the other side won the argument with that same reason.",
      "moral_positive_right": "You argued for more government control yourself.",
      "moral_collective": "You said each farm should follow a plan for the whole town.",
      "moral_safety_net": "You said neighbors should lend a hand and keep the tax small so work still pays.",
      "moral_wealth_gap": "You wanted to help struggling families and close the gap between farms."
    },
    "oppositionAnswered": "The other side",
    "oppositionUnanswered": "The other side, which no one answered,",
    "shiftMine": "Your argument moved the council's mood {amount}.",
    "shiftMineNone": "Your argument didn't move the council's mood either way.",
    "shiftOpp": "{oppLabel} moved the council's mood {amount}.",
    "shiftNet": "In total, the council's mood moved {amount}. Now it {position}.",
    "shiftNetNone": "In total, the council's mood didn't move. It still {position}.",
    "proposalIn": "You asked for: {policy}. The council was open to it, so it passed.",
    "proposalOut": "You asked for: {policy}. The council thought that went too far. So it passed the closest policy it was open to: {enacted}.",
    "lobbyIn": "The {lobby} asked for: {policy}. The council was open to it, so they got it.",
    "lobbyOut": "The {lobby} asked for: {policy}. The council thought that went too far. So it gave them the closest policy it was open to: {enacted}.",
    "centerLine": "The council passed the policy closest to its mood: {policy}.",
    "attribution": "In crisis {k} ({title}), the council's mood moved, and the council stopped being open to what you just asked for. In that meeting, you said: “{argument}” {tail}",
    "attributionStart": "The council hasn't been open to what you asked for at any point in this game.",
    "attributionNow": "The arguments at this meeting moved the council's mood away from what you asked for. {tail}",
    "centerMoved": "In crisis {k} ({title}), the council's mood moved over to this policy: {policy}. That's when you said: “{argument}” {tail}",
    "centerHeld": "Since crisis {k} ({title}), the council's mood has been closest to this policy: {policy}. That's when you said: “{argument}” {tail}",
    "centerStart": "Since the game started, the council's mood has been closest to this policy: {policy}.",
    "immediateHeading": "What happens this turn",
    "offerAccepted": "You took the deal.",
    "offerDeclined": "You said no to the deal.",
    "reportHeading": "How your game went",
    "reportTrajectory": "How the council's mood changed",
    "reportTrajectoryKey": "Each straight solid grey line is a policy. Each straight dashed grey line is the halfway point between two policies. When the mood crosses a halfway point, the council starts leaning toward the next policy.",
    "reportYourRun": "Your game",
    "reportCounterfactual": "Same crises, standing up for your rights every time",
    "reportSideBySide": "Your game next to the rights-every-time game",
    "reportPassed": "Times what you asked for passed",
    "reportFinal": "The council's mood at the end",
    "rightsNeeded": "Rights arguments it would take for the council to be open to freer policies again",
    "rightsNeverEnough": "Never. A rights argument isn't strong enough to beat the other side.",
    "reportOffersNote": "In the rights-every-time game, you say yes to every deal.",
    "shiftStopped": "In total, the arguments pushed the council's mood {amount}. But the mood can't go past the end of the meter, so it {position}.",
    "positionAt": "sits at {value}",
    "shiftMineBack": "Your argument drew the council closer to your plan. Its mood moved {amount}.",
    "shiftMineAtAsk": "The council's mood already sat at the policy your argument asked for. So your argument didn't move the mood.",
    "shiftOppAnswered": "You answered the other side, so the other side didn't move the council's mood.",
    "shiftMinePushed": "Your argument pushed the council's mood {amount}.",
    "shiftOppPushed": "{oppLabel} pushed the council's mood {amount}.",
    "answerPastBack": "Your argument pulled the council closer to the policy you asked for.",
    "shiftOnly": "Now it {position}.",
    "shiftOnlyNone": "It still {position}.",
    "shiftOnlyStopped": "But the mood can't go past the end of the meter, so it {position}.",
    "cardAskLabel": "What I’m asking for",
    "decisionHeading": "What the council decided"
  },
  "draftStrings": {
    "nextCrisis": "Next crisis",
    "stopGame": "Stop and see how my game went",
    "standingFrom": "From crisis {n} ({title})",
    "chartUp": "↑ capitalism (100)",
    "chartDown": "↓ communism (0)",
    "moodEnd": "{value} out of 100",
    "debugUnits": "Debug numbers and the address bar use engine units, from −90 to +90. Players see 0 to 100: 0 is communism, 50 is the middle, and 100 is laissez-faire capitalism.",
    "ruleWillReplace": "The rule from crisis {n} is still in place. It ends if the council passes a policy with a different rule this time, or with no rule.",
    "ruleWillReplaceStricter": "The rule from crisis {n} is still in place. Only a stricter rule would replace it.",
    "ruleEnded": "The rule from crisis {n} ({title}) ends now. This policy replaces it.",
    "ruleSame": "This is the same rule the council passed in crisis {n} ({title}), so nothing changes on your farm.",
    "ruleStricterStays": "The rule from crisis {n} ({title}) stays in place. A freer policy doesn't end a stricter rule.",
    "ruleNoRuleStays": "This policy makes no lasting rule. So the rule from crisis {n} ({title}) stays in place.",
    "farmOwner": "Farm owner",
    "ownerFamily": "Your family",
    "ownerTown": "The town",
    "townFarmContext": "The town owns and runs the farms. You still speak for your family at the council. The farm rules tell the owner what it can do.",
    "ruleForOwner": "What the rule says to the farm owner",
    "replayUpdated": "Some meetings or deals in this saved game have changed. We skipped the old ones and played your other choices again. Some results may have changed.",
    "cornAhead": "{coins} coins ahead",
    "cornAheadOne": "1 coin ahead",
    "cornShort": "{coins} coins short",
    "cornShortOne": "1 coin short",
    "cornEven": "even",
    "noFamilyCornFund": "The town still owns the farms and keeps the corn money. Your family pays 0 coins into the fund and gets 0 coins from it.",
    "cornExampleHeading": "What this could mean for your farm",
    "cornExampleProfit": "Say you have {profit} left after paying your bills. You pay {tax} in corn tax and get {check} back. You finish {balance}.",
    "cornExampleLoss": "Say you are {short} short on your bills. You pay {tax} in corn tax and get a check for {check}. You finish {balance}.",
    "waterExampleSeller": "If you sell {units} units, you pay {tax} into the fund and keep {keep}.",
    "waterExampleBuyer": "If you buy {units} units and sell none, the fund pays {help} and you pay {pay}.",
    "waterExampleBuyerLow": "If you buy {units} units and qualify, the fund pays {help} and you pay {pay}. If you don’t qualify, you pay all {bill}.",
    "blightHealthy": "If your tomatoes stay healthy, you pay {tax} from your {profit} of profit and keep {keep}.",
    "blightHit": "If blight kills the tomatoes on all {plots} plots, you get {check}.",
    "blightSeedOne": "That buys seed for 1 plot.",
    "blightSeedSome": "That buys seed for {plots} plots.",
    "blightSeedAll": "You can plant all {plots} plots and have {left} left for bills.",
    "wholeCoinNote": "At End Turn, add up the earnings each tax covers. Round its bill down to whole coins once for that turn.",
    "rowPolicies": "What the council could pass",
    "taxHeading": "Crisis taxes and help",
    "yearLine": "Year {year} · Start of the turn",
    "shortTaxEnded": "The {label} from crisis {n} ({title}) has ended.",
    "colShort": "Crisis tax or help",
    "waterTaxRate": "Well owners pay {amount} for every {units} units of water they sell.",
    "waterTaxNow": "{rate} The water tax is due at End Turn for {seasons} seasons.",
    "waterBuyerRate": "If you buy water and sell none that season, the fund pays {amount} for every {units} units you buy.",
    "waterBuyerLowRate": "If you buy water, sell none that season, and took in less than {limit} coins from crops in the last {seasons} seasons, the fund pays {amount} for every {units} units you buy.",
    "blightReliefNow": "For {seasons} seasons, a healthy farm pays {pct} of that turn’s crop profit at End Turn. If your crops earned no profit, you pay 0. If blight hit your crop, you pay 0 and get one check of up to {check} coins to help cover what you lost.",
    "blightReliefEnded": "The blight fund from meeting {n} has ended. For {seasons} seasons, a healthy farm paid {pct} of each turn’s crop profit. A farm hit by blight got one check of up to {check} coins to help cover what it lost.",
    "cornFundNow": "When you end this fall turn, you pay {pct} of your corn profit. If you have no corn profit, you pay 0. The fund gives every farm a check for {check}.",
    "cornFundEnded": "The corn fund from meeting {n} has ended. Each farm got the same check."
  },
  "turnCalculator": {
    "heading": "Test a turn",
    "intro": "The council voted on “{title}” at the start of sample turn 1. Count only what your farm earns during each turn.",
    "season": "Sample turn {n}",
    "context": "Council rule: {rule}.",
    "noTax": "This turn has no crisis tax.",
    "publicFarm": "The town owns this farm and gets its earnings. Your family has no farm tax bill.",
    "publicWells": "The town owns the wells, so you earn no coins from water sales.",
    "crops": "Crop sales (coins)",
    "otherCrops": "Sales of crops besides corn (coins)",
    "corn": "Corn sales (coins)",
    "water": "Water sales (1 coin per unit)",
    "other": "Other earnings (eggs, milk, honey, fruit, market income)",
    "cropCosts": "Cost to grow the crops you sold (coins)",
    "cornCosts": "Cost to grow the corn you sold (coins)",
    "outcome": "What happened to your crop?",
    "healthy": "It stayed healthy",
    "hit": "Blight hit it",
    "lost": "Value of your lost crop (coins)",
    "bought": "Water you bought (units)",
    "priorSales": "Crop sales in the four seasons before this turn (coins)",
    "error": "Enter a whole number of zero or more in each box.",
    "end": "End Turn",
    "next": "Start next turn",
    "restart": "Try again",
    "receipt": "Turn {n} receipt",
    "totalEarned": "Total farm earnings",
    "droughtTax": "Drought tax on water sales",
    "discount": "Water bill discount",
    "blightTax": "Blight tax on healthy crop profit",
    "blightCheck": "Blight check paid when the fund started",
    "cornTax": "Tax on corn profit",
    "cornCheck": "Corn fund check",
    "totalTax": "Total tax at End Turn",
    "rangeError": "That amount is too large to count exactly. Try a smaller amount.",
    "survivingCrops": "Sales from crops that survived (coins)"
  }
};
