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
      "trigger": "The valley is short of water. In a drought, corn, tomatoes, and pumpkins that go dry sell for half price. When wells are private, you can start a water business in your first season. You can dig wells and sell water to neighbors even if you never plant a crop. Each level of a finished well supplies enough water for 10 crops each season. Your crops use what they need, and at season’s end you sell the rest. A buyer pays 16 coins per crop’s worth of water. You get 8 coins and the other 8 pay for delivery. Some farmers want the council to act.",
      "lobby": "Valley Water Users' Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Farms own the water they pump",
          "immediate": "The council makes no new rules and gives no new help. Each farm owns the water its own well pumps, and farms can buy and sell water.",
          "drag": "None",
          "modifier": "No new rules or help. Wells and the water market are the drought's own rules.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Courts make sure water deals are kept",
          "immediate": "Courts now make sure every water deal is kept. A farm that is paid for water must deliver it.",
          "drag": "Courts make sure every water deal is kept.",
          "modifier": "No farm effect. The courts rule is story; it plays like +90.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 30,
          "name": "Water sellers must sell to every farm at one price",
          "immediate": "Courts make sure every water deal is kept. A farm that sells water must sell to any farm that asks, at the same price for everyone. It can't charge some farms more, or refuse a farm it doesn't like. The council collects no money and hands none out.",
          "drag": "Courts make sure every water deal is kept. Water sellers must sell to any farm at one price.",
          "modifier": "No farm effect. The one-price rule is story; it plays like +60.",
          "effects": [],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Every farm pays the same fee for a water checker",
          "immediate": "Courts make sure every water deal is kept. Water sellers must sell to any farm at one price. The council also hires a water checker to make sure every farm gets all the water it paid for. For the next four seasons, every farm pays the same 2 coins each season for the checker. A farm pays this fee whether or not it buys water.",
          "drag": "Courts make sure every water deal is kept. Water sellers must sell to any farm at one price.",
          "modifier": "Every farm pays 2 coins a season for 4 seasons for a water checker. No help with the price of water.",
          "effects": [
            {
              "type": "flatFee",
              "coins": 2,
              "seasons": 4,
              "label": "Water checker fee"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -30,
          "name": "Leave the water market alone, plus a floor for the neediest",
          "immediate": "Courts make sure every water deal is kept. Farms can buy and sell water. For the next four seasons, the council takes 5% of the coins from every harvest you sell. After that, any farm that earned less than 100 coins in those four seasons gets half the difference between what it earned and 100 coins. That farm can spend those coins on anything.",
          "drag": "Courts make sure every water deal is kept.",
          "modifier": "5% harvest tax for 4 seasons. Then a farm that earned under 100 coins in those seasons gets half the gap.",
          "effects": [
            {
              "type": "harvestTax",
              "pct": 5,
              "seasons": 4,
              "label": "Drought floor tax"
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
          "name": "A harvest tax pays part of the price of water",
          "immediate": "Courts make sure every water deal is kept. For the next four seasons, the council takes a share of the coins from every harvest you sell. It takes 15% of the first 4,000 of those coins in the four seasons, and 25% of every coin above 4,000. So a farm that sells a lot pays a bigger share. During this drought, when you buy water for a thirsty crop, the council pays 4 coins of the market price. You pay the other 12. Any farm gets this help, rich or poor. The council keeps any coins left over.",
          "drag": "Courts make sure every water deal is kept.",
          "modifier": "Harvest tax for 4 seasons: 15% of the first 4,000 coins sold, 25% above that. Water costs 12, not 16, this drought.",
          "effects": [
            {
              "type": "harvestTax",
              "pct": 15,
              "seasons": 4,
              "label": "Water help tax",
              "pctOver": 25,
              "overCoins": 4000
            },
            {
              "type": "waterHelp",
              "coins": 4,
              "seasons": 4,
              "duration": "crisis"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -90,
          "name": "The valley board controls all the well water",
          "immediate": "The valley board now controls all the well water. The board takes over any well on your farm. Any well built later, even one you pay for, belongs to the board too. The board hands out the water as it thinks best, and the poorest farms get the most. The board spreads the water thin, so your farm gets water for only about 40% of its thirsty crops. Your other thirsty crops get no water and die. You can't buy or sell water. During this drought, even the crops that get water don't get enough. So they will sell for only half as much at harvest.",
          "drag": "The valley board still controls every well in the valley. Any well built later, even one you pay for, belongs to the board too. The board still gives the most water to the poorest farms. Each season, your farm gets water for only about 40% of its thirsty crops. Your other thirsty crops get no water and die. You can't buy or sell water.",
          "modifier": "Stays: the board controls every well (yours sealed), and any well built later goes to the board too; it gives the most water to the poorest farms; only 40% of your thirsty crops get water each season; no water trade. No land is taken.",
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
              "type": "sealBuilding",
              "building": "well",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0,
          "endedText": "The valley board no longer controls the wells. Every well goes back to its farm, even one built while the board had it. Farms can buy and sell water again."
        }
      ]
    },
    {
      "id": "Blight",
      "title": "Crop disease",
      "trigger": "A crop disease called blight is spreading through the valley. It comes from bad seed and spreads to nearby farms. It has already killed one of your crops. You can't plant that crop again for two planting seasons.",
      "lobby": "Seed Trade Association",
      "lobbyAsk": -30,
      "policies": [
        {
          "pos": 90,
          "name": "Buy any seed, and pay for any harm it does",
          "immediate": "You can now buy premium seed. It costs 50% more, and you harvest 30% more from it. But about one planting in eight has the disease and dies. When one of your premium plantings dies, the disease spreads next door. Then you must pay your neighbors that crop's usual price, such as 34 coins for corn.",
          "drag": "Any farm whose seed makes a neighbor's crop sick must pay the neighbor for that crop. You can still buy premium seed.",
          "modifier": "Premium seed unlocked, and it stays (seed 1.5x, harvest 1.3x, 1 in 8 dies); a dead premium planting pays neighbors the crop's base price. No help: the lost crop stays blocked for two planting seasons.",
          "effects": [
            {
              "type": "unlockAction",
              "action": "premiumSeed",
              "seedMult": 1.5,
              "yieldMult": 1.3,
              "failOneIn": 8,
              "duration": "standing"
            },
            {
              "type": "damages",
              "on": "diseasedPremium",
              "per": "baseSale",
              "duration": "standing"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 60,
          "name": "Seed sellers may add a 'checked safe' label",
          "immediate": "The council sets what 'checked safe' means. A seed seller who puts the label on bad seed must pay for the harm that seed does. Sellers pay for their own checking. Seed sellers hurry to get the label, because buyers pay more for seed that has it. So soon almost all seed has the label, and seed costs more.",
          "drag": "Seed costs about a quarter more.",
          "modifier": "Seed costs 1.25x, and it stays. No premium seed. No money rule.",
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
          "pos": 30,
          "name": "Seed labels, and a longer wait for the lost crop",
          "immediate": "Seed sellers hurry to get the 'checked safe' label. Soon almost all seed has the label, and seed costs about a quarter more. Sellers pay for their own checking. The council also makes a rule for every farm. You can't plant your lost crop for three planting seasons, not two. That way the disease dies out first. The council collects no money and hands none out.",
          "drag": "Seed costs about a quarter more.",
          "modifier": "Seed costs 1.25x, and it stays. The lost crop waits 3 planting seasons, not 2. No money rule.",
          "effects": [
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            },
            {
              "type": "recoverySeasons",
              "seasons": 3,
              "duration": "once"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": 0,
          "name": "Seed labels, a longer wait, and a label checker",
          "immediate": "Seed sellers hurry to get the 'checked safe' label. Soon almost all seed has the label, and seed costs about a quarter more. You can't plant your lost crop for three planting seasons, not two. A county checker tests sellers' seed, so the label stays true. For the next four seasons, every farm pays the same 2 coins each season for this checker.",
          "drag": "Seed costs about a quarter more.",
          "modifier": "Seed costs 1.25x, and it stays. The lost crop waits 3 planting seasons. Every farm pays 2 coins a season for 4 seasons for a label checker.",
          "effects": [
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            },
            {
              "type": "recoverySeasons",
              "seasons": 3,
              "duration": "once"
            },
            {
              "type": "flatFee",
              "coins": 2,
              "seasons": 4,
              "label": "Label checker fee"
            }
          ],
          "tilesLost": 0,
          "offer": false,
          "offerTiles": 0
        },
        {
          "pos": -30,
          "name": "Seed labels, a longer wait, plus a floor for the neediest",
          "immediate": "Seed sellers hurry to get the 'checked safe' label. Soon almost all seed has the label, and seed costs about a quarter more. You can't plant your lost crop for three planting seasons, not two. For the next four seasons, the council takes 5% of the coins from every harvest you sell. After that, any farm that earned less than 100 coins in those four seasons gets half the difference between what it earned and 100 coins. That farm can spend those coins on anything.",
          "drag": "Seed costs about a quarter more.",
          "modifier": "Seed costs 1.25x, and it stays. The lost crop waits 3 planting seasons. 5% of every sale for 4 seasons; then a farm that earned under 100 in those seasons gets half the gap, to spend on anything.",
          "effects": [
            {
              "type": "seedCostMult",
              "mult": 1.25,
              "duration": "standing"
            },
            {
              "type": "recoverySeasons",
              "seasons": 3,
              "duration": "once"
            },
            {
              "type": "harvestTax",
              "pct": 5,
              "seasons": 4,
              "label": "Crop disease floor tax"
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
          "name": "Checked seed for all, with permits and a harvest tax",
          "immediate": "The county now checks every seller's seed. Checked seed costs about a quarter more, to pay the seed checkers. For the next four seasons, a tax takes a share of the coins from every harvest you sell. It takes 10% of the first 4,000 of those coins in the four seasons, and 20% of every coin above 4,000. So a farm that sells a lot pays a bigger share. The tax pays to run the county's permit office. The council keeps any coins left over. With every farm's seed checked, the disease can't come back to your fields. You don't need a permit this season. Your lost crop isn't blocked, so you can plant it again in its next planting season.",
          "drag": "Checked seed costs about a quarter more. The seed is treated to stop the disease, so you harvest 10% less. You need a permit to plant, so the county knows every plot uses checked seed. Get the permit at the council office the season before you plant. You can't plant the same crop twice in a row on one plot. If you plant without a permit, or plant the same crop twice in a row, you pay a fine.",
          "modifier": "Lost crop not blocked; no permit needed this season. Harvest tax for 4 seasons: 10% of the first 4,000 coins sold, 20% above that. These stay: seed 1.25x, harvests 0.9x, a permit the season before planting, no crop twice in a row on a plot, fines (3x the crop price).",
          "effects": [
            {
              "type": "recoverySeasons",
              "seasons": 0,
              "duration": "once"
            },
            {
              "type": "harvestTax",
              "pct": 10,
              "seasons": 4,
              "label": "Permit office tax",
              "pctOver": 20,
              "overCoins": 4000
            },
            {
              "type": "permitDelay",
              "on": "plant",
              "duration": "standing",
              "afterSeasons": 1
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
            },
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
          "pos": -90,
          "name": "A valley seed board picks your crops",
          "immediate": "All your seed now comes from the seed board. It checks the seed, so seed costs about a quarter more. Each season, the board chooses one crop for you to grow.",
          "drag": "The seed board decides what you grow, and its seed costs about a quarter more. The board keeps a fifth of every crop to hand out by need, so you harvest 20% less from every crop. If you plant a crop the board didn't choose, you pay a fine.",
          "modifier": "These stay: all seed from the board at 1.25x, the board picks the crop, harvests 0.8x, fines (3x the crop price) for any other crop. No money rule.",
          "effects": [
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
            },
            {
              "type": "seedCostMult",
              "mult": 1.25,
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
      "argument": "No one owns water until they do the work to pump it. That work makes it theirs, just like growing crops. Every farm has the right to sell its water or buy more. High prices don't give anyone a right to water another farm pumped. The council should make no new rules. Your water is yours to use or sell."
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
      "conclusionPos": -30,
      "argument": "Let farms sell spare water to neighbors. Courts should make sure both sides keep their deals. Farms without wells can buy water, and prices guide it to where it's worth the most. But no family should lack money for basic needs. For four seasons, tax every harvest sale at 5%. Use the tax to help farms that earn too little. Let them spend the money as they choose."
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
      "conclusionPos": -60,
      "argument": "Let farms keep their wells and trade water. Every farm needs water, so we should share the cost of a drought fairly. Tax every harvest sale to help pay for water. Any farm that needs to buy water should get help, rich or poor. A farm that sells a lot should pay a bigger share of its coins, because it can spare more. That's a fair way to share the cost."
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
      "argument": "The whole valley comes first. Water belongs to all of us. Rich farms shouldn't have green fields while poor farms dry up. Put the valley board in charge of every well, including yours and any built later. Give the most water to the poorest farms. Stop all water sales. Your farm will get too little water, and many crops will die. But no single farm comes before the valley."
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
      "argument": "You have a right to choose your own seed. You may choose seed that grows more, even if it could carry disease. If it fails, you lose the crop. If it makes a neighbor's crops sick, you must pay for the damage. The council should protect each farm's rights. It should leave the choice of seed to you."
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
      "conclusionPos": -30,
      "argument": "Farmers need a way to spot safe seed. Let sellers earn a 'checked safe' label. They'll want it because buyers pay more for seed they trust. But no family should lack money for basic needs. For four seasons, tax every harvest sale at 5%. Use the tax to help farms that earn too little. Let them spend the money as they choose. Seed will cost more and every farm pays the tax, but farmers still choose their seed."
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
      "argument": "Every farm deserves safe seed, rich or poor. The county should check all seed, with a tax on every harvest to help pay the cost. A farm that sells a lot should pay a bigger share of its coins, because it can spare more. Farmers must get permission to plant and switch crops on each plot. Treated seed will cost more and grow 10% less. These rules will bring safe seed to every field."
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
      "argument": "The whole valley comes first. The food we grow belongs to all of us. One farm's bad seed can spread disease to its neighbors. A single seed board should supply all seed and choose what we plant. Seed will cost more, and each farm will keep less of its harvest. But protecting the valley matters more than any one farm."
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
    "legendNow": "The shaded part shows the policies the council is open to now. Any policy outside it goes too far for the council. The dot is the council's mood.",
    "legendBefore": "The shaded part shows the policies the council was open to before this meeting. The dashed part shows the policies it is open to after this meeting.",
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
      "practical_floor": "You said markets work better. But you also said the council may make every farm pay to help the neediest. After you said that, the other side only argued about how much.",
      "moral_fair_share": "You argued for more government control yourself. You said what the valley has should be shared fairly. The other side agreed and only asked to share more."
    },
    "answerPast": {
      "moral_rights": "You stood up for your rights.",
      "practical": "You said what you asked for would work. But you never said why it was right.",
      "moral_common_good": "You argued about what's best for everyone. But the other side won the argument with that same reason.",
      "moral_positive_right": "You argued for more government control yourself.",
      "moral_collective": "You argued for more government control yourself.",
      "practical_floor": "You said markets work better. But you also said the council may make every farm pay to help the neediest.",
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
    "shiftMineBack": "The council's mood had already gone past what your argument asked for. So your argument pulled the mood back {amount}.",
    "shiftMineAtAsk": "The council's mood already sat at the policy your argument asked for. So your argument didn't move the mood.",
    "shiftOppAnswered": "You answered the other side, so the other side didn't move the council's mood.",
    "shiftMinePushed": "Your argument pushed the council's mood {amount}.",
    "shiftOppPushed": "{oppLabel} pushed the council's mood {amount}.",
    "answerPastBack": "The council's mood had gone past what your argument asked for. So your argument pulled the mood back.",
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
      "chartKey": "Each year shows the community tax plus any crisis tax, added together. A crisis tax lasts four seasons (one year).",
      "colShort": "Crisis tax or fee (one year)",
      "colTown": "Town rules and jobs started (+) or stopped (−)",
      "colRate": "Community tax",
      "totTownRate": "Community tax at the end",
      "totTownList": "What the town pays for at the end",
      "totAverage": "Average share of your harvest sales taken over the years you played",
      "totHighest": "Most taken in any one year",
      "totFees": "Crisis fees paid",
      "averageNote": "This average counts each of the {years} years you played, up to when the next meeting would have come. The community tax counts in every year it was in place. Each crisis tax counts for one year.",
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
      "rangeNote": "Where a crisis tax has two rates, the first number is for a farm that gets {line} coins or less for its harvests in the four seasons. The second number uses the higher rate on every coin. No farm pays quite that much, but a very big farm comes close."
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
