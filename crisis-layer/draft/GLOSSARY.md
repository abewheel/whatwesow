# Designer glossary for the crisis simulator

## What the player chooses

**Crisis and trigger.** A crisis is a problem the council meets to address. Three types recur in the draft simulator. They are drought, crop disease (blight), and too much of one crop (oversupply). The trigger is the opening situation that gives people a reason to speak. A drying creek threatens crops. Whether the council should tax water sales is still an open question.

**Hand and argument.** The hand is the four cards offered at a meeting. Picking a card chooses what the player says to the council. Each card gives a reason and names the policy the speaker wants.

**Moral and practical arguments.** A moral argument says what people owe each other or who has the right to decide. Rand argues that people own what they earn and can choose whether to help and how. Roosevelt asks what share of a common burden is fair. Marx argues that the valley should decide together how to meet people’s needs. Friedman makes the practical case. For example, a coin toward water can save a crop today.

## How the council decides

**Policy, position and spectrum.** A policy says what the council will actually do. A position is its place on that crisis’s spectrum. From greater council control to greater individual freedom, the seven displayed positions are **0, 17, 33, 50, 67, 83 and 100**. These numbers mark positions. The policy text gives any tax rate, price or number of baskets. Four arguments can lead to seven possible policies.

**Council mood, shift and Overton window.** The mood is one shared point on the meter. A shift is a change in that point after an argument. The shaded area around it is the Overton window, the range of policies the council is willing to consider. Moving the window changes which policies are within reach across all crises. Crossing a town threshold can also change a town-wide rule or tax.

**Proposal and enacted policy.** Under the normal simulator settings, read a choice in this order.

1. Read the argument and **What I’m asking for**. This identifies the speaker’s proposal.
2. Pick the argument. It can move the council’s mood, which moves the window.
3. Read **What the council decided**. If the proposal is inside the new window, it passes. Otherwise the council passes the available policy closest to the proposal. Debug settings can change this decision rule or the order of those steps.

**Result, report and ledger.** The result screen, also called the reveal, shows this meeting’s argument, mood shift, council decision and consequences. The run report compares the player’s whole history with a game that chose Rand at every meeting. The debug ledger gives designers one row per meeting with the exact proposal, mood change and policy passed.

## What happens on the farm

**Immediate, temporary and standing effects.** The result describes what happens now. During oversupply the price of corn falls immediately. A corn profit tax applies that fall, while a water tax can run for four seasons. A standing rule continues between meetings. By default, the next decision on that same crisis can keep, replace or end it.

**Community tax and End Turn.** The community tax is a share of all income the farm earns in a season, including harvest sales, water sales and market earnings. When you press End Turn, the game adds up the season's earnings and charges each tax once on the income covered by its rule. Each tax rounds down to whole coins for that season. At 5%, two 10-coin sales in one turn mean 1 coin of tax.

**Water tax and bill discount.** At End Turn, a seller pays tax on the water sold that season. If your farm buys water and sells none that season, the fund can pay part of your bill. Small eligible purchases count together toward the discount across the four seasons. At 83, only buyers with less than 100 coins in crop sales over the last four seasons qualify. At 67, any buyer who sells no water can get help.

**Blight relief.** Crop disease can destroy the plants on a plot. The player keeps the land and its soil improvements. A healthy farm pays a tax at each of the next four End Turns on any profit from crops sold that season. A farm hit by blight pays zero into the fund and gets one check when the rule passes, up to the value of its lost crop.

**Corn profit and equal checks.** Corn profit is the money left from corn sales after growing costs and bills. When the council creates a corn fund, farms with a profit pay the chosen share. A farm with a loss pays zero. Each policy sets a check in coins that is the same for every farm, including those that paid the tax. The player can pay more than the check in a good fall or use the check to cover bills in a hard fall.

**Collectivization.** The town takes ownership of the farms and runs them together. At 17 in the oversupply crisis, families own their farms and pay half their corn profit. At 0 the town takes the farms and their harvests, pays the families nothing, gives out food by need, and keeps the proceeds from sales. A later oversupply decision that ends the takeover returns ownership to the families.

## A drought choice played two ways

Start two games with the normal settings. At the first drought, choose Marx in both. He asks the council to take every well. The council moves toward his proposal and passes **Pay more of the bill** at 50. The wells stay privately owned. On eight units, the seller puts three coins into the fund. A buyer who sells no water pays six coins and the fund pays two.

At blight, choose Rand in one game and Marx in the other. That meeting settles blight relief and shifts the shared mood. The first drought decision stays on the record. In both games, then choose Rand at oversupply and choose Rand again when drought returns. The first council now allows tax-free water sales. The second passes a tax of one coin per eight to help water buyers. The different blight arguments changed what a later council would accept. Each new water rule took effect at the drought meeting.
