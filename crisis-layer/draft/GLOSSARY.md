# Designer glossary for the crisis simulator

## What the player chooses

**Crisis and trigger.** A crisis is a problem the council meets to address at the start of a turn, before the player does any farm work. Three types recur in the draft simulator. They are drought, crop disease (blight), and too much of one crop (oversupply). The trigger is the opening situation that gives people a reason to speak. A drying creek threatens crops. Whether the council should tax water sales is still an open question.

**Hand and argument.** The hand is the four cards offered at a meeting. Picking a card chooses what the player says to the council. Each speaker gets two short sentences. The first gives the reason. The second asks for a specific policy. The result screen explains the bill, who qualifies, and what the council passed.

**Moral and practical arguments.** A moral argument says what matters and who has the right to decide. A practical argument explains what people are likely to do under a rule. Each crisis uses the same four character standards. The dialogue, tax rates and checks are written for the game.

- **Friedman** starts from the belief that neighbors should help each other through hard times. He defends freedom by pointing out that a family is more likely to dig a well or plant another crop if it can keep enough of what it earns. On each card, name the work the smaller tax still makes worth doing. [Friedman on poverty relief](https://miltonfriedman.hoover.org/internal/media/dispatcher/214028/full#page=1) · [Friedman on tax rates and enterprise](https://www.independent.org/pdf/tir/tir_03_3_07_friedman.pdf#page=1)
- **Warren** wants to help struggling families and objects to how far ahead other farms get. Envy is part of the game's reading of this character. Let players hear why the gap itself bothers her. The historical inspiration is Warren's public case that concentrated wealth brings power. [Warren on wealth and power](https://www.warren.senate.gov/newsroom/press-releases/icymi-in-speech-warren-sets-agenda-and-redlines-for-2025-tax-fight-urges-democrats-back-popular-biden-policy-to-tax-the-rich/)
- **Marx** wants one plan for all the farms, even when his own family would choose differently. In a drought he argues for shared ownership of the wells. In a blight he wants the town to choose what everyone plants. When corn prices fall, he wants the town to own and run the farms together so families can grow what the town needs. [Marx on common ownership and need](https://www.marxists.org/archive/marx/works/1875/gotha/ch01.htm)
- **Rand** starts from rational self-interest. A farmer has a right to build the life she wants and keep what she earns. If a neighbor matters to her, she can choose whether and how to help. [Rand on rational self-interest](https://courses.aynrand.org/works/the-objectivist-ethics/)

## How the council decides

**Policy, position and spectrum.** A policy says what the council will actually do. A position is its place on that crisis’s spectrum. From greater council control to greater individual freedom, the seven displayed positions are **0, 17, 33, 50, 67, 83 and 100**. These numbers mark positions. Warren asks for **17** in all three crises. Her 50% tax applies to water sales in drought, healthy farms’ crop profit in blight, and corn profit in oversupply. Four arguments can lead to seven possible policies.

**Council mood, shift and Overton window.** The mood is one shared point on the meter. A shift is a change in that point after an argument. The shaded area around it is the Overton window, the range of policies the council is willing to consider. A blight vote can bring a higher water tax within reach. That tax takes effect only if the council passes it at a drought meeting.

**Proposal and enacted policy.** Under the normal simulator settings, read a choice in this order.

1. Read the argument and **What I’m asking for**. This identifies the speaker’s proposal.
2. Pick the argument. It can move the council’s mood, which moves the window.
3. Read **What the council decided**. If the proposal is inside the new window, it passes. Otherwise the council passes the available policy closest to the proposal. Debug settings can change this decision rule or the order of those steps.

**Result, report and ledger.** The result screen, also called the reveal, shows this meeting’s argument, mood shift, council decision and consequences. The run report compares the player’s whole history with a game that chose Rand at every meeting. The debug ledger gives designers one row per meeting with the exact proposal, mood change and policy passed.

## What happens on the farm

**Immediate, temporary and standing effects.** The crisis opens the season, and the policy the council passes applies to farm work that same turn. During oversupply the lower price and any new corn profit tax apply to that fall’s sales. A four-season water tax begins with water sold in the drought meeting’s season and lasts through the fourth End Turn. A standing rule continues between meetings. By default, the next decision on that same crisis can keep, replace or end it.

**Crisis taxes and End Turn.** When you press End Turn, the simulator totals the sales or profit covered by each active crisis tax. It charges that tax once and rounds down to whole coins for the season. For example, a healthy farm with 20 coins of crop profit pays 1 coin under a 5% blight tax. In a season without an active crisis tax, the tax bill is zero.

**Water tax and bill discount.** At End Turn, a seller pays tax on the water sold that season. If your farm buys water and sells none that season, the fund can pay part of your bill. Small eligible purchases count together toward the discount across the four seasons. At both 83 and 67, sellers pay 1 coin per 8 units sold and eligible buyers save 1 coin per 8 bought. At 83, buyers must also have earned less than 100 coins from crop sales over the last four seasons. At 67, buyers at any crop income can get help.

**Blight relief.** Crop disease can destroy the plants on a plot. The player keeps the land and its soil improvements. A healthy farm pays a tax at each of the next four End Turns on any profit from crops sold that season. A farm hit by blight pays zero into the fund and gets one check when the rule passes, up to the value of its lost crop.

**Corn profit and equal checks.** Corn profit is the money left from corn sales after growing costs and bills. When the council creates a corn fund, farms with a profit pay the chosen share. A farm with a loss pays zero. Each policy sets a check in coins that is the same for every farm, including those that paid the tax. The player can pay more than the check in a good fall or use the check to cover bills in a hard fall.

**Collectivization.** The town takes ownership of the farms and runs them together. At 17 in the oversupply crisis, families own their farms and pay half their corn profit. At 0 the town takes the farms and their harvests, pays the families nothing, gives out food by need, and keeps the proceeds from sales. A later oversupply decision that ends the takeover returns ownership to the families.

## A drought choice played two ways

Start two games with the normal settings. At the first drought, choose Marx in both. He asks the council to take every well. The council moves toward his proposal and passes the policy at **50**. The wells stay privately owned. On eight units, the seller puts two coins into the fund and keeps six. A buyer who sells no water pays six coins and the fund pays two.

At blight, choose Rand in one game and Marx in the other. That meeting settles blight relief and shifts the shared mood. The first drought decision stays on the record. In both games, then choose Rand at oversupply and choose Rand again when drought returns. The first council now allows tax-free water sales at **100**. The second passes the tax at **83**. Sellers pay one coin per eight, and buyers who earned less from crops can get help. The different blight arguments changed what a later council would accept. Each new water rule took effect at the drought meeting.
