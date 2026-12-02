window.CONTENT = {
  "_draft": "Draft for the crisis simulator only: the seven-step meter with the community tax. The farm game reads ../content.json, not this file. Regenerate content.js after editing: node -e \"const c=require('./content.json');require('fs').writeFileSync('content.js','window.CONTENT = '+JSON.stringify(c,null,2)+';\\n')\"",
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
      "trigger": "The creek is drying up. Corn, tomatoes, and pumpkins that go dry sell for half price. Anyone can spend 180 coins to dig a well, even in the first season and even with no crops. A finished well gives 30 units of water each season. One unit waters one regular plot. A plant that needs extra water takes 2 units. Use what you need, then sell what your neighbors want for 1 coin per unit, delivery included. A family with two regular plots can buy water for 2 coins. The council must decide who pays when a family needs water.",
      "lobby": "Valley Water Users' Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Buy and sell water freely",
          "immediate": "You own the well you dug. You decide how much water to use and how much to sell. For 8 units, your neighbor pays 8 coins. You keep all 8. There is no water tax or water fund.",
          "drag": "None",
          "modifier": "Private wells. Buyers pay 1 coin per unit. Sellers keep what buyers pay.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Put 1 coin in the fund to help a few buyers",
          "immediate": "For four seasons, sellers put 1 coin in the water fund for every 8 units they sell. The seller keeps 7 coins. Small sales count together. A family can get help if it buys water, sells none, and took in less than 100 coins from crops in the last four seasons. The fund pays for one unit per family each season, starting with the families that earned the least.",
          "drag": "None",
          "modifier": "Seller pays 1 coin per 8 units sold. Each buyer who gets help saves 1 coin per season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 1,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterVoucher",
              "coins": 1,
              "seasons": 4,
              "maxUnitsPerFarmPerSeason": 1,
              "lookbackSeasons": 4,
              "salesBelow": 100,
              "incomeSources": [
                "harvestSales"
              ],
              "priority": "lowestSalesFirst",
              "funding": "waterSalesTax",
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "Who saves a coin?",
          "example": "Four well owners each sell 8 units. That makes 32 units sold and 4 coins for the fund. It costs 1 coin to run the fund. The other 3 coins buy one unit each for three families. Each family saves 1 coin on its water bill."
        },
        {
          "pos": 30,
          "name": "Put 2 coins in the fund to help more buyers",
          "immediate": "For four seasons, sellers put 2 coins in the water fund for every 8 units they sell. The seller keeps 6 coins. Small sales count together. A family can get help if it buys water, sells none, and took in less than 100 coins from crops in the last four seasons. The fund pays for one unit per family each season, starting with the families that earned the least.",
          "drag": "None",
          "modifier": "Seller pays 2 coins per 8 units sold. Each buyer who gets help saves 1 coin per season.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 2,
              "unitsPerBatch": 8,
              "seasons": 4,
              "label": "Water sales tax"
            },
            {
              "type": "waterVoucher",
              "coins": 1,
              "seasons": 4,
              "maxUnitsPerFarmPerSeason": 1,
              "lookbackSeasons": 4,
              "salesBelow": 100,
              "incomeSources": [
                "harvestSales"
              ],
              "priority": "lowestSalesFirst",
              "funding": "waterSalesTax",
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "Who saves a coin?",
          "example": "Four well owners each sell 8 units. That makes 32 units sold and 8 coins for the fund. It costs 2 coins to run the fund. The other 6 coins buy one unit each for six families. Each family saves 1 coin on its water bill."
        },
        {
          "pos": 0,
          "name": "Help every buyer pay for water",
          "immediate": "For four seasons, a well owner puts 3 coins in the water fund for every 8 units sold and keeps 5. If you buy water and sell none, the fund pays 2 coins of every 8 coins on your water bill. You pay 6. Buyers can get help at any income. Small sales and purchases count together.",
          "example": "You buy water for 8 regular plots. The bill is 8 coins. You pay 6 and the fund pays 2. The well owner puts 3 coins into the fund and keeps 5.",
          "drag": "None",
          "modifier": "Seller pays 3 coins per 8 units sold. On 8 units bought, the fund pays 2 coins and the buyer pays 6.",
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
              "coinsPerBatch": 2,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "Who pays for 8 units of water?"
        },
        {
          "pos": -30,
          "name": "Pay more of each buyer’s bill",
          "immediate": "For four seasons, a well owner puts 4 coins in the water fund for every 8 units sold and keeps 4. If you buy water and sell none, the fund pays 3 coins of every 8 coins on your water bill. You pay 5. Buyers can get help at any income. Small sales and purchases count together.",
          "drag": "None",
          "modifier": "Seller pays 4 coins per 8 units sold. On 8 units bought, the fund pays 3 coins and the buyer pays 5.",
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
              "coinsPerBatch": 3,
              "unitsPerBatch": 8,
              "seasons": 4,
              "excludeWaterSellers": true
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "Who pays for 8 units of water?",
          "example": "A neighbor buys 4 units today and 4 later. That is 8 units in all. The neighbor pays 5 coins and the fund pays 3. The well owner puts 4 coins into the fund and keeps 4."
        },
        {
          "pos": -60,
          "name": "Pay half of each buyer’s bill",
          "immediate": "For four seasons, a well owner puts 6 coins in the water fund for every 8 units sold and keeps 2. If you buy water and sell none, the fund pays 4 coins of every 8 coins on your water bill. You pay 4. Buyers can get help at any income. Small sales and purchases count together.",
          "drag": "None",
          "modifier": "Seller pays 6 coins per 8 units sold. On 8 units bought, the fund pays 4 coins and the buyer pays 4.",
          "effects": [
            {
              "type": "waterSalesTax",
              "coinsPerBatch": 6,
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
          "exampleHeading": "Who pays for 8 units of water?",
          "example": "An 8-coin water bill is split in half. The buyer pays 4 coins and the fund pays 4. The well owner puts 6 coins into the fund and keeps 2."
        },
        {
          "pos": -90,
          "name": "The council takes the wells",
          "immediate": "The council takes every well and pays the owner nothing. Even if you spent 180 coins to dig your well, you get 0 coins for it. New wells belong to the council too. No one can buy or sell well water. Your family pays nothing for the water the council gives you. The council sends water first to the farms it thinks need it most. Your share keeps about 2 out of 5 thirsty crops alive. Those crops still sell for half price this drought. The rest die.",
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
      "trigger": "A crop disease called blight has hit the valley. A farm that loses a crop keeps its land. It can plant again the next time that crop is in season. Picture five farms with five tomato plots each. Four have a healthy harvest. Each sells its tomatoes for 105 coins and spent 45 coins on seed. That leaves 60 coins of profit. The fifth farm loses all five plots of tomatoes. Fresh seed costs 9 coins per plot, so it needs 45 coins to plant all five again. You could be a healthy neighbor or the family that lost its crop. What should the council do?",
      "lobby": "Seed Trade Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Let neighbors choose whether and how to help",
          "immediate": "If your crop stays healthy, you pay 0 coins in relief tax. You choose whether to help a neighbor and how. You could give seed or coins. If your crop dies, you get 0 coins from the council. You can buy fresh seed with savings or gifts. A farm that caused the damage still owes its neighbor for what it ruined.",
          "drag": "If your farm spreads blight to a neighbor, you must pay for the crop your neighbor lost.",
          "modifier": "No relief tax or fund payout. Neighbors can give freely. Farms pay for crop losses they cause.",
          "effects": [
            {
              "type": "damages",
              "on": "spreadBlight",
              "per": "actualCropLoss",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "Five tomato plots",
          "example": "The fund pays for 0 plots. A gift of 9 coins buys seed for one plot. A family needs 45 coins to plant all five again."
        },
        {
          "pos": 60,
          "name": "5% of profit for a small fund",
          "immediate": "For four seasons, each healthy farm pays 5 coins out of every 100 coins of crop profit into the blight fund. Profit is what a farm has left after paying for seed, water, and the other costs of growing its crop. A farm with no profit pays nothing. A farm hit by blight can get cash to plant again or pay bills. If several farms lose crops, a farm that lost twice as much gets twice as much help, up to the value of the crop it lost.",
          "drag": "None",
          "modifier": "Healthy farms pay 5% of crop profit for four seasons. Farms hit by blight share the fund based on the crops they lost.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 5,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "byCropLoss",
              "cap": "actualCropLoss",
              "label": "Blight relief fund"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you pay 3 coins from your 60 coins of profit and keep 57. The four healthy farms put in 12 coins together. It takes 3 coins to run the fund. If yours is the farm that lost its tomatoes, you get 9 coins. That buys seed for 1 of your 5 plots."
        },
        {
          "pos": 30,
          "name": "10% of profit to give more help",
          "immediate": "For four seasons, each healthy farm pays 10 coins out of every 100 coins of crop profit into the blight fund. Profit is what a farm has left after paying for seed, water, and the other costs of growing its crop. A farm with no profit pays nothing. A farm hit by blight can get cash to plant again or pay bills. If several farms lose crops, a farm that lost twice as much gets twice as much help, up to the value of the crop it lost.",
          "drag": "None",
          "modifier": "Healthy farms pay 10% of crop profit for four seasons. Farms hit by blight share the fund based on the crops they lost.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 10,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "byCropLoss",
              "cap": "actualCropLoss",
              "label": "Blight relief fund"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you pay 6 coins from your 60 coins of profit and keep 54. The four healthy farms put in 24 coins together. It takes 6 coins to run the fund. If yours is the farm that lost its tomatoes, you get 18 coins. That buys seed for 2 of your 5 plots."
        },
        {
          "pos": 0,
          "name": "20% of profit to cover most of the seed bill",
          "immediate": "For four seasons, each healthy farm pays 20 coins out of every 100 coins of crop profit into the blight fund. Profit is what a farm has left after paying for seed, water, and the other costs of growing its crop. A farm with no profit pays nothing. A farm hit by blight can get cash to plant again or pay bills. If several farms lose crops, a farm that lost twice as much gets twice as much help, up to the value of the crop it lost.",
          "drag": "None",
          "modifier": "Healthy farms pay 20% of crop profit for four seasons. Farms hit by blight share the fund based on the crops they lost.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 20,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "byCropLoss",
              "cap": "actualCropLoss",
              "label": "Blight relief fund"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you pay 12 coins from your 60 coins of profit and keep 48. The four healthy farms put in 48 coins together. It takes 12 coins to run the fund. If yours is the farm that lost its tomatoes, you get 36 coins. That buys seed for 4 of your 5 plots."
        },
        {
          "pos": -30,
          "name": "30% of profit to cover the whole seed bill",
          "immediate": "For four seasons, each healthy farm pays 30 coins out of every 100 coins of crop profit into the blight fund. Profit is what a farm has left after paying for seed, water, and the other costs of growing its crop. A farm with no profit pays nothing. A farm hit by blight can get cash to plant again or pay bills. If several farms lose crops, a farm that lost twice as much gets twice as much help, up to the value of the crop it lost.",
          "drag": "None",
          "modifier": "Healthy farms pay 30% of crop profit for four seasons. Farms hit by blight share the fund based on the crops they lost.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 30,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "byCropLoss",
              "cap": "actualCropLoss",
              "label": "Blight relief fund"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you pay 18 coins from your 60 coins of profit and keep 42. The four healthy farms put in 72 coins together. It takes 18 coins to run the fund. If yours is the farm that lost its tomatoes, you get 54 coins. You can plant all 5 plots and have 9 coins left."
        },
        {
          "pos": -60,
          "name": "Half the profit to help until harvest",
          "immediate": "For four seasons, each healthy farm pays 50 coins out of every 100 coins of crop profit into the blight fund. Profit is what a farm has left after paying for seed, water, and the other costs of growing its crop. A farm with no profit pays nothing. A farm hit by blight can get cash to plant again or pay bills. If several farms lose crops, a farm that lost twice as much gets twice as much help, up to the value of the crop it lost.",
          "drag": "None",
          "modifier": "Healthy farms pay 50% of crop profit for four seasons. Farms hit by blight share the fund based on the crops they lost.",
          "effects": [
            {
              "type": "blightReliefFund",
              "pct": 50,
              "seasons": 4,
              "payer": "healthyFarms",
              "base": "positiveCropProfit",
              "recipients": "blightHitFarms",
              "distribution": "byCropLoss",
              "cap": "actualCropLoss",
              "label": "Blight relief fund"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "exampleHeading": "If these were your five tomato plots",
          "example": "If your tomatoes stay healthy, you pay 30 coins from your 60 coins of profit and keep 30. The four healthy farms put in 120 coins together. It takes 30 coins to run the fund. If yours is the farm that lost its tomatoes, you get 90 coins. You can plant all 5 plots and have 45 coins left for other bills."
        },
        {
          "pos": -90,
          "name": "The board runs planting",
          "immediate": "The seed board supplies the seed and picks what each farm may plant. It takes 1 out of every 5 baskets grown and gives food to families it thinks need it most. A family hit by blight can plant in the crop’s next season if the board gives it that seed.",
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
          "example": "If your harvest is worth 105 coins, you give the board tomatoes worth 21 coins. If you lose your crop, the board decides what food and seed you get. If it gives you tomato seed for five plots, you can plant all five. If it chooses another crop, you can plant 0 tomato plots."
        }
      ],
      "replantDelaySeasons": 0,
      "blightExample": {
        "healthyFarms": 4,
        "hitFarms": 1,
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
      "cardType": "Moral — rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "My neighbor spent 180 coins digging her well. When my tomatoes were drying up, her work gave me a way to save them. I had the right to ask for water. She had the right to name her price. We both said yes. What I paid her is hers. She can choose whether to help the next farmer and how. Let us keep our wells and trade water without a tax."
    },
    {
      "id": "D-LIB-M",
      "crisis": "Drought",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical_floor",
      "cardType": "Practical — markets, plus a floor",
      "explicitShift": -11,
      "conclusionPos": 60,
      "argument": "A neighbor can water one regular plot for 1 coin. Digging a well costs 180. Let neighbors keep their wells and trade. For four seasons, have sellers put 1 of every 8 coins from water sales into a fund. That’s a 12.5% tax. The fund can buy one unit per season for a buyer who took in less than 100 coins from crops over the last four seasons. Help the buyers who earned the least first."
    },
    {
      "id": "D-PRO-M",
      "crisis": "Drought",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Roosevelt",
      "premiseType": "moral_fair_share",
      "cardType": "Moral — fair shares",
      "explicitShift": -12,
      "conclusionPos": -30,
      "argument": "Today my well is full and yours is dry. If our places were switched, I’d want my family to have a fair chance to save its crop. I should accept my share of that cost while I’m the one with water to sell. Let us keep our wells. For four seasons, put 4 of every 8 coins from water sales into the fund. That’s a 50% tax. On an 8-coin water bill, the fund pays 3 and the buyer pays 5."
    },
    {
      "id": "D-SOC",
      "crisis": "Drought",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — collective justice",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "The farmer dug the well, but the water runs under all our fields. When there’s one bucket left, whose crop will die first? That family should get the bucket. The valley should decide where it goes. Let the council take every well without paying the owners. End water sales and send water first to the farms that need it most."
    },
    {
      "id": "B-OBJ",
      "crisis": "Blight",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "If my bad seed ruined your tomatoes, I owe you for what I destroyed. If the blight came from somewhere else, I can choose whether to help and how. The harvest I worked for is mine. I’d give you seed so you can plant again. Let each neighbor make that choice, with no relief tax."
    },
    {
      "id": "B-LIB-M",
      "crisis": "Blight",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical_floor",
      "cardType": "Practical — markets, plus a floor",
      "explicitShift": -11,
      "conclusionPos": 60,
      "argument": "It takes 9 coins to replant one tomato plot. A small fund can help a family buy seed in time for planting. Farmers can still choose what to grow. For four seasons, have healthy farms put 5 coins out of every 100 coins of crop profit into the fund. Share the money among the farms that lost crops."
    },
    {
      "id": "B-PRO-M",
      "crisis": "Blight",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Roosevelt",
      "premiseType": "moral_fair_share",
      "cardType": "Moral — fair shares",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "When we planted, none of us knew whose field would get sick. I’d want the valley to stand by my family if we lost everything. Now my crop is healthy and yours is gone. It’s my turn to keep that promise. For four seasons, have healthy farms put half their crop profit into a fund for the families that lost crops."
    },
    {
      "id": "B-SOC",
      "crisis": "Blight",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — collective justice",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "Your children worked beside you just as mine did beside me. Blight struck your field and spared mine. Why should that decide which children eat? The valley should share the harvest so every family has food. Let one board supply the seed, choose what we plant, and take 1 basket out of every 5 for the families that need it most."
    },
    {
      "id": "O-OBJ",
      "crisis": "Overproduction",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "My family paid for the seed and did the work. The coins we earned are ours. My neighbor is short on rent, and I’d like to help her. I want to choose whether to give her coins, lend her coins, or say no. Every family should have that choice."
    },
    {
      "id": "O-LIB-M",
      "crisis": "Overproduction",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical",
      "cardType": "Practical — a small safety net",
      "explicitShift": 11,
      "conclusionPos": 60,
      "argument": "A farm that closes this fall can’t plant next spring. A few coins now could help it pay the rent and stay open. Let’s start small. Take 5 coins out of every 100 in corn profit. Give every farm the same check and let each farmer decide what to plant next."
    },
    {
      "id": "O-PRO-M",
      "crisis": "Overproduction",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Roosevelt",
      "premiseType": "moral_fair_share",
      "cardType": "Moral — fair shares",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "My neighbor sold every basket she grew. She’s still short on rent. If that were my family, I’d want the town to stand by us. This year my farm can do more, so it should. Let every farm put half its corn profit into the fund. Then give every family the same check."
    },
    {
      "id": "O-SOC",
      "crisis": "Overproduction",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — collective justice",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "A child needs supper whether her family owns ten fields or none. I think the farms should belong to everyone. Let the town take all the farms without paying the owners and run them together. Then we can give food to the families that need it most."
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
    "handHint": "Pick the argument you would make. Your words can change which plans the council is willing to pass.",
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
      "moral_rights": "Your rights",
      "practical": "What works",
      "moral_common_good": "What's best for everyone",
      "moral_positive_right": "Everyone is owed the basics",
      "moral_collective": "The group comes first",
      "practical_floor": "Markets work, plus a floor",
      "moral_fair_share": "A fair share for everyone"
    },
    "answer": {
      "moral_rights": "You stood up for your rights. You said the choice is yours to make. The council heard both sides, and you won that argument.",
      "practical": "You showed that what you asked for would work. But you never said why it was right. So the council heard only one argument about right and wrong. That was the argument for more government control.",
      "moral_common_good": "You argued about what's best for everyone. The other side said more government control is best for the whole valley. So the other side won the argument with the same reason you gave.",
      "moral_positive_right": "You argued for more government control yourself.",
      "moral_collective": "You argued for more government control yourself. You said the group comes first, so the valley should hand out what each farm needs.",
      "practical_floor": "You said people do well when they can buy and sell. You also said the council could take some of what farms earn to help another family. The next question was how much it could take.",
      "moral_fair_share": "You argued for more government control yourself. You said what the valley has should be shared fairly. The other side agreed and only asked to share more."
    },
    "answerPast": {
      "moral_rights": "You stood up for your rights.",
      "practical": "You said what you asked for would work. But you never said why it was right.",
      "moral_common_good": "You argued about what's best for everyone. But the other side won the argument with that same reason.",
      "moral_positive_right": "You argued for more government control yourself.",
      "moral_collective": "You argued for more government control yourself.",
      "practical_floor": "You said people do well when they can buy and sell. You also said the council could take some of what farms earn to help another family.",
      "moral_fair_share": "You argued for more government control yourself."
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
    "immediateHeading": "What happens now",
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
  "communityTax": {
    "rule": "After each meeting, every town rule or job whose line is above the council's mood is in place. A rule or job stops when the mood reaches its line moving toward capitalism. That rule or job starts again if the mood falls back below its line. At 95 or higher there are no town rules and no community tax.",
    "strings": {
      "rowPolicies": "What the council could pass",
      "rowTown": "The town's jobs and rules",
      "legendTown": "On the bottom row, the short line is the council's mood now. The town rules and jobs to its right, in the purple strip, are in place. When the mood moves toward capitalism and reaches a rule or job, that rule or job stops. If the mood falls back below it, the rule or job starts again. Only the jobs with a % add to your community tax.",
      "taxHeading": "Taxes and fees",
      "totalNow": "Share of your harvest sales you pay now",
      "totalSplit": "{town} community tax + {short} crisis tax",
      "pays": "The town pays for {list}.",
      "rate": "Community tax: {pct} of every harvest you sell. It goes down when the council's mood reaches {line}.",
      "paysNothing": "The town pays for nothing, so there is no community tax.",
      "shortTaxNow": "{label}: {pct} of every harvest you sell for the next four seasons. Then it ends.",
      "shortTaxEnded": "The {label} from crisis {n} ({title}) has ended.",
      "feeNow": "{label}: {coins} coins each season for the next four seasons. Then it ends.",
      "feeEnded": "The {label} from crisis {n} ({title}) has ended.",
      "yearLine": "Year {year}",
      "townHeading": "Your town",
      "moved": "The council's mood moved toward communism. Here's what changed in the town.",
      "added": "Now the town also pays for {service}, {why}.",
      "rateNow": "Your community tax is now {pct} of every harvest you sell.",
      "same": "The town pays for the same jobs as before. Your community tax stays {pct}.",
      "stillNone": "The town still pays for nothing, so there is still no community tax.",
      "nothingShort": "nothing",
      "feesTotal": "{coins} coins",
      "chartHeading": "Share of your harvest sales taken in taxes each year",
      "chartKey": "The chart counts taxes on harvest sales. The meeting table also shows taxes on corn profit, blight relief, and water sales.",
      "colShort": "Crisis tax or fee",
      "colTown": "Town rules and jobs started (+) or stopped (−)",
      "colRate": "Community tax",
      "totTownRate": "Community tax at the end",
      "totTownList": "What the town pays for at the end",
      "totAverage": "Average share of your harvest sales taken over the years you played",
      "totHighest": "Highest share of harvest sales taken in one year",
      "totFees": "Crisis fees paid",
      "averageNote": "This average counts each of the {years} years you played, up to when the next meeting would have come. The community tax counts in every year it was in place. Each crisis tax on harvest sales counts for one year.",
      "reportTownCell": "Community tax: {pct}",
      "noTax": "no tax",
      "rulesHeading": "The town's rules for your farm",
      "rulesNone": "None.",
      "rateGone": "There is no community tax now.",
      "movedUp": "The council's mood moved toward capitalism. Here's what changed in the town.",
      "sameRules": "The town's rules for your farm stay the same.",
      "nothingChanged": "Nothing in the town changed.",
      "nextLift": "Next to stop: {name}, when the council's mood reaches {line}. Now it sits at {mood}.",
      "bareCount": "On your farm that is {bare} of your {plots} plots.",
      "totTownRules": "The town's rules at the end",
      "noneShort": "none",
      "stillByCrisis": "But your farm still has to follow a rule from crisis {n} ({title}) that asks for something like this. That rule is in the list of rules from past crises.",
      "nextRule": "Next town rule to stop: {name}, when the council's mood reaches {line}. Now it sits at {mood}.",
      "alsoByCrisis": "A rule from crisis {n} ({title}) asks something like this too.",
      "shortTaxNowTwo": "{label}: {pct} of the first {line} coins your harvests bring in over the next four seasons, and {pctOver} of every coin above {line}. Then it ends.",
      "totalNowTwo": "Share of your harvest sales you pay now: {low} of the first {line} coins your harvests bring in over these four seasons. On every coin above {line}, you pay {high}.",
      "totalSplitTwo": "{town} community tax + {short} or {shortOver} crisis tax",
      "threeFarmsHeading": "What the {label} takes from three farms",
      "threeFarmsFirst": "Over the four seasons, a farm that gets {coins} coins for its harvests pays {tax} coins. That is {share}.",
      "threeFarmsNext": "A farm that gets {coins} coins pays {tax} coins. That is {share}.",
      "about": "about {pct}",
      "chartKeyTwo": "In a year when a crisis tax has two rates, a shaded band shows both. The bottom of the band is the total share on the first {line} coins (community tax plus the lower rate). The top is the total share on coins above {line}.",
      "reportTwoCell": "{label} {pct}, then {pctOver} above {line} coins",
      "range": "{low} to {high}",
      "rangeNote": "Where a crisis tax has two rates, the first number is for a farm that gets {line} coins or less for its harvests in the four seasons. The second number uses the higher rate on every coin. No farm pays quite that much, but a very big farm comes close.",
      "waterTaxRate": "Well owners pay {amount} for every {units} units of water they sell.",
      "waterTaxNow": "{rate} This lasts {seasons} seasons.",
      "blightReliefNow": "For {seasons} seasons, farms the blight missed pay {pct} of their crop profits into the fund. A farm with no profit pays nothing. Farms that lost crops to blight share the money.",
      "blightReliefEnded": "The blight fund from crisis {n} has ended. For {seasons} seasons, farms the blight missed paid {pct} of their crop profits to help farms that lost crops.",
      "cornFundNow": "This fall, you pay {pct} of your corn profit. If you have no profit, you pay 0. The fund gives every farm a check for {check}.",
      "cornFundEnded": "The corn fund from meeting {n} has ended. Each farm got the same check."
    },
    "lines": [
      {
        "key": "landBook",
        "line": 95,
        "rule": true,
        "short": "Land book",
        "tag": "Land book",
        "ruleNew": "Now the town keeps a land book that shows who owns what. That way, no one can say your land or barn is theirs. The town writes each new building or upgrade in the book first, so each one takes one more season to finish. Trees and wells don't have to wait.",
        "ruleNow": "Land book: the town writes down who owns what. New buildings and upgrades go in the book first, so each one takes one more season to finish. Trees and wells don't have to wait.",
        "ruleOff": "The town's land book rule has stopped. The town no longer makes new buildings and upgrades wait a season.",
        "effects": [
          {
            "type": "buildDelay",
            "seasons": 1,
            "exempt": [
              "tree",
              "well"
            ]
          }
        ],
        "alsoText": "A rule from crisis {n} ({title}) makes buildings wait a season too. The two rules share one wait, so buildings still wait only one season."
      },
      {
        "key": "rotation",
        "line": 88,
        "rule": true,
        "short": "Crop rotation",
        "tag": "Crop rotation",
        "ruleNew": "Now every farm must rotate its crops. That means you can't plant the same crop on one plot twice in a row. This keeps crop disease from building up and spreading to the next farm.",
        "ruleNow": "Crop rotation: you can't plant the same crop on one plot twice in a row, so crop disease can't build up.",
        "ruleOff": "The town's crop rotation rule has stopped. The town no longer asks you to change crops on a plot.",
        "effects": [
          {
            "type": "cropRotation"
          }
        ],
        "alsoText": "A rule from crisis {n} ({title}) asks for crop rotation too. Both rules ask for the same thing, so when you rotate your crops, you follow both."
      },
      {
        "key": "fire",
        "line": 80,
        "rule": true,
        "short": "Fire rules",
        "tag": "Fire rules",
        "ruleNew": "Now every farm must follow the town's fire rules. For every 8 plots you have, you must leave 1 plot empty as a firebreak. That way, a fire on one farm can't spread to the next.",
        "ruleNow": "Fire rules: a firebreak keeps a fire from spreading to the next farm. So for every 8 plots you have, you leave 1 plot empty as a firebreak.",
        "ruleOff": "The town's fire rules have stopped. The town no longer asks you to keep plots empty.",
        "bareEvery": 8,
        "effects": [
          {
            "type": "fallow",
            "share": 0.125
          }
        ],
        "alsoText": "A rule from crisis {n} ({title}) keeps plots empty too. Those empty plots count as your firebreaks, so you don't need to leave more plots empty."
      },
      {
        "key": "permits",
        "line": 70,
        "rule": true,
        "short": "Planting permits",
        "tag": "Permits",
        "ruleNew": "Now you must get a free planting permit at the council office a season before you plant. That way, the town can plan how much food the valley grows. If you don't have a permit, you can't plant that season.",
        "ruleNow": "Planting permits: get a free permit at the council office a season before you plant. This lets the town plan how much food the valley grows.",
        "ruleOff": "The town's planting permit rule has stopped. The town no longer asks you to get a permit before you plant.",
        "effects": [
          {
            "type": "permitDelay"
          }
        ],
        "alsoText": "A rule from crisis {n} ({title}) asks for a permit too. One permit covers both rules."
      },
      {
        "key": "brigade",
        "line": 55,
        "tag": "Fire brigade, school",
        "short": "Fire brigade and school",
        "service": "a fire brigade and a school",
        "why": "so fires are put out fast and every child can learn to read",
        "pct": 15,
        "listNames": [
          "a fire brigade",
          "a school"
        ],
        "offText": "The town no longer pays for a fire brigade and a school. Families pay a fire company or a teacher themselves, if they choose."
      },
      {
        "key": "help",
        "line": 40,
        "tag": "Family help",
        "short": "Help for families who earn too little",
        "service": "help for families who earn too little",
        "why": "because they need it",
        "pct": 10,
        "offText": "The town no longer pays for help for families who earn too little. Neighbors and charities can still help, if they choose."
      },
      {
        "key": "doctor",
        "line": 25,
        "tag": "Doctors",
        "short": "A doctor for every family",
        "service": "a doctor for every family",
        "why": "because they need it",
        "pct": 15,
        "offText": "The town no longer pays for a doctor for every family. Families pay a doctor themselves."
      },
      {
        "key": "food",
        "line": 10,
        "tag": "Food, housing",
        "short": "Food and housing by need",
        "service": "food and housing for all families",
        "why": "because they need it",
        "pct": 20,
        "offText": "The town no longer hands out food and housing by need. Families buy their own."
      }
    ],
    "freedom": {
      "short": "Complete freedom",
      "text": "Complete freedom: the town makes no rules for your farm and takes no community tax. A sheriff and a judge keep the peace and settle who owns what. Only the people who go to court pay for them. Families pay a fire company or a teacher themselves, if they choose."
    },
    "exampleFarms": [
      500,
      6000,
      40000
    ]
  },
  "waste": {
    "shareLost": 0.25,
    "line": "Of every 4 coins a crisis tax or fee collects, 1 coin is lost on the way. That coin is wasted on extra paperwork and mistakes, or taken by people who cheat. This happens both inside the council and outside it.",
    "exampleHeading": "What that means for one crop"
  },
  "draftStrings": {
    "rightsShort": "You stood up for your rights. That moved the council's mood toward capitalism, but not far enough for the council to pass what you asked for.",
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
    "cornExampleLoss": "Say you are {short} short on your bills. You pay {tax} in corn tax and get a check for {check}. You finish {balance}."
  }
};
