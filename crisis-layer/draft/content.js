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
      "Eminent domain",
      "Overproduction",
      "Drought",
      "Price crash",
      "Eminent domain",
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
      }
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
      }
    },
    {
      "id": "Eminent domain",
      "title": "Land for the town",
      "trigger": "The town is growing and needs space for more homes. The county wants to use farmland. Its plan includes the fields on the east edge of your farm.",
      "lobby": "County Board",
      "lobbyAsk": -30,
      "note": "Survey stakes appear; no farm effect until a policy passes.",
      "policies": [
        {
          "pos": 90,
          "name": "The county builds only on its own land",
          "immediate": "None",
          "drag": "None",
          "modifier": "No change to your farm.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "A home builder may buy land if the owner says yes",
          "immediate": "The county marks the edges of farms as places for new homes. But the county buys no land itself. A home builder offers to buy 4 plots at the edge of your farm. The builder will pay 20% more than the plots are worth, with its own money. You can say no.",
          "drag": "None",
          "modifier": "Offer from a home builder: sell 4 edge plots for 120% of what they are worth. The county spends nothing. Saying no changes nothing.",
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
          "pos": 30,
          "name": "The county sets the price of land for homes",
          "immediate": "The county sets the price of farmland for homes. The price is what the land is worth, and no more. A home builder offers to pay that price for 4 plots at the edge of your farm. The builder uses its own money. You can say no. The county spends no money.",
          "drag": "None",
          "modifier": "Offer from a home builder: sell 4 edge plots for what they are worth. The county sets the price and spends nothing. Saying no changes nothing.",
          "effects": [
            {
              "type": "sellTiles",
              "count": 4,
              "selection": "edge",
              "cashPerTile": 1,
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
          "name": "The county sets the price, and its land office checks each sale",
          "immediate": "The county sets the price of farmland for homes. The price is what the land is worth, and no more. A home builder offers to pay that price for 4 plots at the edge of your farm. The builder uses its own money. You can say no. The county's land office checks every land sale. For the next four seasons, every farm pays the same 2 coins each season to run the land office. You pay this fee whether or not you sell land.",
          "drag": "None",
          "modifier": "Offer from a home builder: sell 4 edge plots for what they are worth. Every farm pays 2 coins a season for 4 seasons for the land office, sold or not.",
          "effects": [
            {
              "type": "sellTiles",
              "count": 4,
              "selection": "edge",
              "cashPerTile": 1,
              "onAccept": true,
              "duration": "once"
            },
            {
              "type": "flatFee",
              "coins": 2,
              "seasons": 4,
              "label": "Land office fee"
            }
          ],
          "tilesLost": 0,
          "offer": true,
          "offerTiles": 4
        },
        {
          "pos": -30,
          "name": "The county offers full price, plus a floor for the neediest",
          "immediate": "The county offers to buy 4 plots at the edge of your farm. It will pay what they're worth. You can say no to the sale. For the next four seasons, the council takes 5% of the coins from every harvest you sell. After that, any farm that earned less than 100 coins in those four seasons gets half the difference between what it earned and 100 coins. That farm can spend those coins on anything.",
          "drag": "None",
          "modifier": "Offer from the county: sell 4 edge plots for what they're worth. 5% harvest tax for 4 seasons, sold or not; farms under 100 coins get half the gap.",
          "effects": [
            {
              "type": "sellTiles",
              "count": 4,
              "selection": "edge",
              "cashPerTile": 1,
              "onAccept": true,
              "duration": "once"
            },
            {
              "type": "harvestTax",
              "pct": 5,
              "seasons": 4,
              "label": "Land floor tax"
            },
            {
              "type": "incomeFloor",
              "line": 100,
              "share": 0.5
            }
          ],
          "tilesLost": 0,
          "offer": true,
          "offerTiles": 4
        },
        {
          "pos": -60,
          "name": "Take land at full price, partly paid by a tax",
          "immediate": "The county takes 6 plots from all over your farm, wherever its plan needs them. The county pays you what the plots are worth. Most of those coins come from the families who buy the new homes. The rest come from a tax. For the next four seasons, the tax takes a share of the coins from every harvest you sell. It takes 10% of the first 4,000 of those coins in the four seasons, and 20% of every coin above 4,000. So a farm that sells a lot pays a bigger share. The council keeps any coins left over. Your farm's other plots are now part of the town's plan, so the county has to approve what you build.",
          "drag": "The county must approve each new building or upgrade. So each one takes one season longer to build.",
          "modifier": "Takes 6 plots from anywhere, paid at full worth, mostly by the new home buyers. Harvest tax for 4 seasons: 10% of the first 4,000 coins sold, 20% above that. Building takes one season longer, for good.",
          "effects": [
            {
              "type": "removeTiles",
              "count": 6,
              "selection": "random",
              "cashPerTile": 1,
              "duration": "once",
              "mostlyPaidBy": "homeBuyers"
            },
            {
              "type": "harvestTax",
              "pct": 10,
              "seasons": 4,
              "label": "Land payment tax",
              "pctOver": 20,
              "overCoins": 4000
            },
            {
              "type": "buildDelay",
              "seasons": 1,
              "duration": "standing"
            }
          ],
          "tilesLost": 6,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -90,
          "name": "Take the best land, pay nothing",
          "immediate": "The county picks the land it wants. It takes your 8 best plots and pays you nothing. The county saves the rest of your farm for the town to grow into. So you can't add more buildings. Trees don't count. With less farmland left, the county also picks what you plant, so the town has enough food.",
          "drag": "The county limits building on your farm. You can't build more of any kind of building than you have now. You also can't build any kind of building you don't have yet. Trees don't count. You need a permit to plant. Get the permit at the council office the season before you plant. Each season, the county picks the one crop you may plant. If you plant any other crop, or plant without a permit, you pay a fine.",
          "modifier": "Takes your 8 best plots for nothing. For good: a building cap, planting permits, one crop a season, fines.",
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
      ]
    },
    {
      "id": "Overproduction",
      "title": "Too much of one crop",
      "trigger": "Your farm had its best year ever. But there's now more of your top crop for sale than buyers want. Its price has dropped 25%. Other farmers blame you for their trouble selling crops. They want the council to act.",
      "lobby": "Growers' Association",
      "lobbyAsk": -30,
      "note": "In the real game, trigger off farm value above a threshold.",
      "policies": [
        {
          "pos": 90,
          "name": "No new rules",
          "immediate": "The council makes no new rules. Your top crop still sells for 25% less this fall. By spring, its price is back to normal.",
          "drag": "None",
          "modifier": "No effects. The crisis's own drop (top crop 25% less) runs this fall only.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Farmers can choose to grow less together",
          "immediate": "A group of farmers offers you a deal. Every farm in the group destroys its top crop on every plot after the first 5. From then on, no farm in the group grows that crop on more than 5 plots. In return, your top crop sells at its normal price this fall, not 25% less. You can say no.",
          "drag": "You can grow your top crop on 5 plots at most. That's your part of the deal, and the council makes you keep it.",
          "modifier": "Deal: top crop past 5 plots destroyed, normal price this fall, 5-plot cap stays",
          "effects": [
            {
              "type": "priceMult",
              "crop": "top",
              "mult": 1,
              "onAccept": true,
              "duration": "crisis"
            },
            {
              "type": "destroyCrop",
              "crop": "top",
              "aboveTiles": 5,
              "onAccept": true,
              "duration": "once"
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
          "pos": 30,
          "name": "Every farm holds back its extra crop",
          "immediate": "This fall, every farm must hold back its extra crop, so it doesn't all go on sale at once. You get paid a season late for each sale of your top crop while more than 5 plots of it are still planted. You still get this fall's price, which is 25% less. The council collects no money and hands none out.",
          "drag": "None",
          "modifier": "Top-crop sales held a season while over 5 plots, this fall only. No money rule.",
          "effects": [
            {
              "type": "sellDelay",
              "on": "excess",
              "duration": "crisis"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Every farm pays the same fee for a council storehouse",
          "immediate": "This fall, the council stores every farm's extra top crop, so it doesn't all go on sale at once. You get paid a season late for each sale of your top crop while more than 5 plots of it are still planted. For the next four seasons, every farm pays the same 2 coins each season to run the storehouse. Your top crop still sells for 25% less.",
          "drag": "None",
          "modifier": "Every farm pays 2 coins a season for 4 seasons for the storehouse; top-crop sales held a season while over 5 plots, this fall only.",
          "effects": [
            {
              "type": "flatFee",
              "coins": 2,
              "seasons": 4,
              "label": "Storehouse fee"
            },
            {
              "type": "sellDelay",
              "on": "excess",
              "duration": "crisis"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -30,
          "name": "Let the price fall, plus a floor for the neediest",
          "immediate": "This policy adds no rules about what you plant. Your top crop still sells for 25% less this fall. The low price tells farms to grow less of it. For the next four seasons, the council takes 5% of the coins from every harvest you sell. After that, any farm that earned less than 100 coins in those four seasons gets half the difference between what it earned and 100 coins. That farm can spend those coins on anything.",
          "drag": "None",
          "modifier": "5% harvest tax for 4 seasons; then half the gap below 100 coins paid out",
          "effects": [
            {
              "type": "harvestTax",
              "pct": 5,
              "seasons": 4,
              "label": "Crop floor tax"
            },
            {
              "type": "incomeFloor",
              "line": 100,
              "share": 0.5
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -60,
          "name": "The council limits planting and sales",
          "immediate": "The council destroys your top crop on every plot after the first 5. From now on, the council limits how much each farm plants and sells, so every farm gets its turn. Starting now, the council also locks every crop at its normal price from before the drop. This fall, the council holds up your top crop's price, so your top crop sells for only 10% less than normal, not 25%. For the next four seasons, a tax takes a share of the coins from every harvest you sell and gives them to the council. It takes 10% of the first 4,000 of those coins in the four seasons, and 20% of every coin above 4,000. So a farm that sells a lot pays a bigger share. The tax pays to hold up your top crop's price this fall. The council keeps any coins left over.",
          "drag": "You can't grow your top crop on more than 5 plots. One plot in five must stay empty each season. Breaking either rule costs a fine. Each season you can make about one sale for every two plots you have. Sales over that number earn nothing and don't count toward upgrades. Crop prices never go up, even when you improve your farm.",
          "modifier": "Top crop past 5 plots destroyed; 5-plot cap, empty plots, fines, sales limit and price lock stay; harvest tax for 4 seasons, 10% of the first 4,000 coins sold and 20% above that; top crop only 10% off this fall",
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
            },
            {
              "type": "harvestTax",
              "pct": 10,
              "seasons": 4,
              "label": "Crop price tax",
              "pctOver": 20,
              "overCoins": 4000
            },
            {
              "type": "priceMult",
              "crop": "top",
              "mult": 0.9,
              "duration": "crisis"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -90,
          "name": "Take the crop and any earnings above average",
          "immediate": "The valley board takes all of your top crop now, on every plot, and hands the food out by need. From now on, that crop is banned.",
          "drag": "At every harvest, you earn no more for a crop than the average farm in the valley does. The valley board takes anything above that and hands it out to the farms that need it most. Crop prices never go up. You can't upgrade your buildings. Each season, the board sets a limit on how many sales you can make, and the limit changes each season. Sales over the limit earn nothing and don't count toward upgrades. Planting the banned crop costs a fine.",
          "modifier": "Top crop taken and banned; above-average take, frozen upgrades, changing sales limit, price lock and planting fine stay",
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
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Leave prices alone",
          "immediate": "The council makes no new rules. You still get 40% less for everything you sell this season and next.",
          "drag": "None",
          "modifier": "No new rules. Only the drop runs: every sale at 60% this season and next.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Let farmers agree on a price with buyers now",
          "immediate": "While prices are low, you can make a deal with buyers. The deal gets you 80% of the normal price for the next eight seasons (two years). The council makes both sides keep the deal. If prices go back up before the deal ends, you still get only 80%.",
          "drag": "If you made a price deal, it holds for all eight seasons, and the council makes both sides keep it.",
          "modifier": "Price deal you can make this summer or fall: 80% of the normal price for eight seasons, kept by the council.",
          "effects": [
            {
              "type": "unlockAction",
              "action": "forwardContract",
              "mult": 0.8,
              "seasons": 8,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 30,
          "name": "Price deals, and the same deal for every farm",
          "immediate": "While prices are low, you can make a deal with buyers. The deal gets you 80% of the normal price for the next eight seasons. The council makes both sides keep the deal. If prices go back up before the deal ends, you still get only 80%. Every buyer must offer that same deal to every farm that asks. The council collects no money and hands none out.",
          "drag": "If you made a price deal, it holds for all eight seasons, and the council makes both sides keep it.",
          "modifier": "Price deal you can make this summer or fall: 80% of the normal price for eight seasons, kept by the council, offered to every farm. No money rule.",
          "effects": [
            {
              "type": "unlockAction",
              "action": "forwardContract",
              "mult": 0.8,
              "seasons": 8,
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Price deals for every farm, and a price office",
          "immediate": "While prices are low, you can make a deal with buyers. The deal gets you 80% of the normal price for the next eight seasons. Every buyer must offer that same deal to every farm that asks. The council's price office shows what buyers pay and checks that both sides keep their deals. For the next four seasons, every farm pays the same 2 coins each season to run the price office.",
          "drag": "If you made a price deal, it holds for all eight seasons, and the council makes both sides keep it.",
          "modifier": "Price deal for every farm: 80% of the normal price for eight seasons. Every farm pays 2 coins a season for 4 seasons for the price office.",
          "effects": [
            {
              "type": "unlockAction",
              "action": "forwardContract",
              "mult": 0.8,
              "seasons": 8,
              "duration": "standing"
            },
            {
              "type": "flatFee",
              "coins": 2,
              "seasons": 4,
              "label": "Price office fee"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -30,
          "name": "Price deals, plus a floor for the neediest",
          "immediate": "While prices are low, you can make a deal with buyers. The deal gets you 80% of the normal price for the next eight seasons (two years). If prices go back up before the deal ends, you still get only 80%. Without a deal, you still get 40% less while prices are low. For the next four seasons, the council takes 5% of the coins from every harvest you sell. After that, any farm that earned less than 100 coins in those four seasons gets half the difference between what it earned and 100 coins. That farm can spend those coins on anything.",
          "drag": "If you made a price deal, it holds for all eight seasons.",
          "modifier": "Price deal you can make (80% for eight seasons). 5% harvest tax for 4 seasons, then a farm that earned under 100 coins in those seasons gets half the gap.",
          "effects": [
            {
              "type": "unlockAction",
              "action": "forwardContract",
              "mult": 0.8,
              "seasons": 8,
              "duration": "standing"
            },
            {
              "type": "harvestTax",
              "pct": 5,
              "seasons": 4,
              "label": "Price drop floor tax"
            },
            {
              "type": "incomeFloor",
              "line": 100,
              "share": 0.5
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -60,
          "name": "A harvest tax pays to hold prices up",
          "immediate": "Your prices drop only 25%, not 40%. The same goes for every farm, big or small. The council pays for the difference. For the next four seasons, a tax takes a share of the coins from every harvest you sell and gives them to the council. It takes 25% of the first 4,000 of those coins in the four seasons, and 35% of every coin above 4,000. So a farm that sells a lot pays a bigger share. The council keeps any coins left over.",
          "drag": "None",
          "modifier": "Prices at 75%, not 60%, while they are low. Harvest tax for 4 seasons: 25% of the first 4,000 coins sold, 35% above that.",
          "effects": [
            {
              "type": "priceFloor",
              "mult": 0.75,
              "duration": "crisis"
            },
            {
              "type": "harvestTax",
              "pct": 25,
              "seasons": 4,
              "label": "Price help tax",
              "pctOver": 35,
              "overCoins": 4000
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "example": "Say a crop would sell for 100 coins in a normal year. With no help, it sells for 60 coins while prices are low. With the council's help, it sells for 75 coins. But the tax takes about 19 of those coins. So you keep about 56 coins, which is less than with no help at all. That is for the first 4,000 coins your harvests bring in over the four seasons. Once your harvests have brought in more than 4,000 coins, the tax takes about 26 of the 75 coins. Then you keep only about 49 coins."
        },
        {
          "pos": -90,
          "name": "The government buys crops at set prices",
          "immediate": "Prices stay where they were before the drop. The government pays for this in two ways. It charges more for seed, and it pays nothing for crops you sell over its sales limit.",
          "drag": "You can sell only to the government, at a price that never goes up. Each season, the government buys only what the valley needs. So the government allows only a set number of sales, and that number changes every season. Sales over that number earn no coins and don't count toward upgrades. Seed costs 50% more.",
          "modifier": "These stay: sell only to the government at the price from before the drop, a sales limit that changes each season, and seed at 50% more.",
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
      "id": "E-OBJ",
      "crisis": "Eminent domain",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "The town needs more room, but that doesn't give it a right to take your land. If the county can take your fields for any good reason, nothing you own is safe. It should build only on land it already owns. You have the right to keep your farm."
    },
    {
      "id": "E-LIB-M",
      "crisis": "Eminent domain",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical_floor",
      "cardType": "Practical — markets, plus a floor",
      "explicitShift": -11,
      "conclusionPos": -30,
      "argument": "The town has many places to build. The county should pay full price and buy only from owners who agree to sell. Other owners can keep farming. But no family should lack money for basic needs. For four seasons, tax every harvest sale at 5%. Use the tax to help farms that earn too little. Let them spend the money as they choose."
    },
    {
      "id": "E-PRO-M",
      "crisis": "Eminent domain",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Roosevelt",
      "premiseType": "moral_fair_share",
      "cardType": "Moral — fair shares",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "Every family needs room to live, rich or poor. Space shouldn't go only to those who can pay the most. The county should take the land needed for homes and pay the owners full price. A tax on every harvest sale should help cover the cost. A farm that sells a lot should pay a bigger share of its coins, because it can spare more. Some farms will lose fields, but the town will share its space more fairly."
    },
    {
      "id": "E-SOC",
      "crisis": "Eminent domain",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — collective justice",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "No family made this land. It belongs to all of us, and the whole valley comes first. The county should take the best land without paying for it. No family ever had the right to sell it. The county should also choose what farms grow so every family gets enough food. Some farmers will lose fields, but the valley's needs come first."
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
      "argument": "Your land and crops belong to you. You have the right to grow and sell as much as you want. Prices will stay low this fall, and neighbors may struggle to sell. But no farm has a right to another farm's buyers. The council should make no new rules. You should choose what to grow next year."
    },
    {
      "id": "O-LIB-M",
      "crisis": "Overproduction",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical_floor",
      "cardType": "Practical — markets, plus a floor",
      "explicitShift": -11,
      "conclusionPos": -30,
      "argument": "Low prices tell farmers to grow less of this crop. Let them switch to crops buyers want more. Prices guide those choices better than a council plan. But no family should lack money for basic needs. For four seasons, tax every harvest sale at 5%. Use the tax to help farms that earn too little. Let them spend the money as they choose. Every farm pays, but each still chooses what to plant."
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
      "argument": "Every farm deserves a chance to sell at a fair price. The council should limit how much each farm plants and sells. A tax on every harvest will help keep prices up. A farm that sells a lot should pay a bigger share of its coins, because it can spare more. The council will destroy this crop on your extra plots. Your prices won't rise, but every farm will get a chance to sell."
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
      "argument": "The whole valley comes first. No farm should get rich while its neighbors can't sell. The valley should take this crop and give it to families who need it. It should also take any money a farm earns above the average farm's earnings. You'll lose your top crop and earn less, but the valley's needs come first."
    },
    {
      "id": "P-OBJ",
      "crisis": "Price crash",
      "key": "OBJ",
      "persona": "Objectivist",
      "personaLabel": "Rand",
      "premiseType": "moral_rights",
      "cardType": "Moral — rights",
      "explicitShift": 10,
      "conclusionPos": 90,
      "argument": "Your crops belong to you. You have the right to sell at a price you and a buyer agree on. The council should leave prices alone. You'll earn 40% less for two seasons, and some farms may fail. But no farm has a right to make buyers pay more. You should still choose what to do with your crops."
    },
    {
      "id": "P-LIB-M",
      "crisis": "Price crash",
      "key": "LIB-M",
      "persona": "Libertarian",
      "personaLabel": "Friedman",
      "premiseType": "practical_floor",
      "cardType": "Practical — markets, plus a floor",
      "explicitShift": -11,
      "conclusionPos": -30,
      "argument": "Let farmers and buyers agree on a price now: 80% of the usual price for two years. A deal both sides choose works better than a price the council sets. But no family should lack money for basic needs. For four seasons, tax every harvest sale at 5%. Use the tax to help farms that earn too little. Let them spend the money as they choose. Every farm pays, but the council doesn't set prices."
    },
    {
      "id": "P-PRO-M",
      "crisis": "Price crash",
      "key": "PRO-M",
      "persona": "Progressive",
      "personaLabel": "Roosevelt",
      "premiseType": "moral_fair_share",
      "cardType": "Moral — fair shares",
      "explicitShift": -12,
      "conclusionPos": -60,
      "argument": "Every farm deserves a fair price for its work, rich or poor. Tax every harvest to keep prices from falling too far. Then prices drop 25% instead of 40% for all farms. A farm that sells a lot should pay a bigger share of its coins, because it can spare more. That's a fair way to share the cost of a bad year."
    },
    {
      "id": "P-SOC",
      "crisis": "Price crash",
      "key": "SOC",
      "persona": "Socialist",
      "personaLabel": "Marx",
      "premiseType": "moral_collective",
      "cardType": "Moral — collective justice",
      "explicitShift": -15,
      "conclusionPos": -90,
      "argument": "The whole valley comes first. Each farm should grow what it can, and each family should get what it needs. The government should buy crops at the old price, but only as much as the valley needs. It should set each farm's sales limit. Some seasons, you'll sell only part of your harvest. Seed will cost more, but no family will be left behind."
    }
  ],
  "strings": {
    "crisisHeading": "Crisis {n}: {title}",
    "facedBefore": "This crisis has happened before. Last time, the council passed: {policy}.",
    "farmHeading": "Your farm",
    "tilesRemaining": "Plots left",
    "tilesTaken": "Taken by the council",
    "tilesSold": "Sold",
    "farmGone": "Your farm is gone. Every plot has been taken or sold. The council still meets, and its mood can still move.",
    "standingHeading": "Rules from past crises you still have to follow",
    "standingNone": "None yet.",
    "noImmediate": "Nothing changes for you right now.",
    "handHeading": "What do you say to the council?",
    "handHint": "Pick the argument you agree with most.",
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
    "immediateHeading": "What happens to you",
    "offerAccepted": "You took the deal.",
    "offerDeclined": "You said no to the deal.",
    "reportHeading": "How your game went",
    "reportTrajectory": "How the council's mood changed",
    "reportTrajectoryKey": "Each straight solid grey line is a policy. Each straight dashed grey line is the halfway point between two policies. When the mood crosses a halfway point, the council starts leaning toward the next policy.",
    "reportYourRun": "Your game",
    "reportCounterfactual": "Same crises, standing up for your rights every time",
    "reportSideBySide": "Your game next to the rights-every-time game",
    "reportPassed": "Times what you asked for passed",
    "reportTaken": "Plots taken by the council",
    "reportSold": "Plots sold",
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
    "shiftOnlyStopped": "But the mood can't go past the end of the meter, so it {position}."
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
      "chartKey": "Each year shows the community tax plus any crisis tax on harvest sales. A crisis tax lasts four seasons (one year).",
      "colShort": "Crisis tax or fee (one year)",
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
      "blightReliefEnded": "The blight fund from crisis {n} has ended. For {seasons} seasons, farms the blight missed paid {pct} of their crop profits to help farms that lost crops."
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
    "noLandToTake": "Your farm has no land left, so this policy takes no land from you.",
    "landPartlyTaken": "Your farm had only {n} plots left, so the county took only those.",
    "noLandToSell": "Your farm has no land left, so there's nothing to sell.",
    "landPartlySold": "Your farm had only {n} plots left, so you sold those.",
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
    "ruleNoRuleStays": "This policy makes no lasting rule. So the rule from crisis {n} ({title}) stays in place."
  }
};
