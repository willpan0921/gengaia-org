/* ==========================================================================
   GenGaia: incubator/project-1.js
   Gaia Repository No 001: Cool Roofs, by William Pan. The pictures are in incubator/cool-roofs/.
   The Department of Energy took its Cool Roofs page away: those three links open a saved copy from May 2026.
   How the text is written is explained at the top of js/notes.js.
   ========================================================================== */
window.PROJECTS = window.PROJECTS || [];
window.PROJECTS.push({
  number: 1,
  date: '2026-12-28',
  listImage: 'incubator/cool-roofs/white-roofs-from-above.jpg',
  places: { en: 'Pasadena, California', zh: '加利福尼亚州帕萨迪纳', es: 'Pasadena, California', fr: 'Pasadena, Californie', ar: 'باسادينا، كاليفورنيا' },
  themes: { en: 'cool roofs, white roofs, heat, urban heat, climate, inequality, energy, cities, policy, Harvard, Stanford, Shenzhen, United Nations, UN, ECOSOC Youth Forum, Learning Planet, SDG 10, SDG 11, SDG 13' },
  title: {
    en: 'Paint it white, cool the fight: Cool Roofs for a Cool Future',
    zh: '刷白屋顶，为抗热降温：凉爽屋顶，凉爽未来',
    es: 'Píntalo de blanco, enfría la lucha: techos fríos para un futuro fresco',
    fr: 'Peindre en blanc, rafraîchir le combat : des toits frais pour un avenir frais',
    ar: 'اطلِه بالأبيض وبرّد المعركة: أسطح باردة من أجل مستقبل أبرد'
  },
  apa: 'Paint it white, cool the fight: Cool roofs for a cool future',
  summary: {
    en: 'Cool Roofs Advocacy is the first GenGaia project about heat and the people who have to live with it. We push for white and reflective roofs in the neighborhoods that get the hottest, starting in Pasadena, California. Since 2025 the idea has traveled from a Harvard summit to UN Headquarters and back home to a Pasadena city councilmember. Along the way, we asked people around the world what heat feels like where they live.',
    zh: '“凉爽屋顶倡导”是 GenGaia 第一个关于炎热、以及关于不得不与炎热共处的人们的项目。我们推动在最热的社区使用白色和反光的屋顶，从加利福尼亚州帕萨迪纳开始。自 2025 年以来，这个想法从哈佛的一场峰会走到联合国总部，又回到家乡，来到帕萨迪纳的一位市议员面前。一路上，我们询问世界各地的人：在你生活的地方，炎热是什么感觉？（正文为英文。）',
    es: 'Cool Roofs Advocacy es el primer proyecto de GenGaia sobre el calor y las personas que tienen que vivir con él. Impulsamos techos blancos y reflectantes en los barrios donde hace más calor, empezando por Pasadena, California. Desde 2025 la idea ha viajado de una cumbre en Harvard a la Sede de la ONU y de vuelta a casa, hasta un concejal de Pasadena. En el camino, preguntamos a personas de todo el mundo cómo se siente el calor donde viven. (El texto está en inglés.)',
    fr: 'Cool Roofs Advocacy est le premier projet de GenGaia sur la chaleur et sur les personnes qui doivent vivre avec elle. Nous défendons les toits blancs et réfléchissants dans les quartiers les plus chauds, en commençant par Pasadena, en Californie. Depuis 2025, l’idée a voyagé d’un sommet à Harvard au Siège de l’ONU, puis est revenue chez nous, auprès d’un conseiller municipal de Pasadena. En chemin, nous avons demandé à des personnes du monde entier comment elles ressentent la chaleur là où elles vivent. (Le texte est en anglais.)',
    ar: 'مشروع Cool Roofs Advocacy هو أول مشروع لـ GenGaia عن الحر وعن الناس الذين عليهم أن يعيشوا معه. ندعو إلى أسطح بيضاء وعاكسة في الأحياء الأشد حراً، بدءاً من باسادينا في كاليفورنيا. منذ عام 2025 انتقلت الفكرة من قمة في هارفارد إلى مقر الأمم المتحدة، ثم عادت إلى موطنها، إلى عضو في مجلس مدينة باسادينا. وفي الطريق سألنا أشخاصاً حول العالم كيف يشعرون بالحر حيث يعيشون. (النص بالإنجليزية.)'
  },
  by: 'William Pan',
  /* The picture before this one was white-roof.jpg: "Bermuda roof" by Acroterion, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Bermuda_roof.jpg (this line must come back with it). */
  credit: {
    en: 'Photo in the list: white-roofed homes in St. Petersburg, Florida. Credit: Shutterstock, from [Berkeley Lab](https://newscenter.lbl.gov/2019/08/14/cool-roofs-can-help-shield-californias-cities-against-heat-waves/), 2019.',
    zh: '列表图片：佛罗里达州圣彼得堡的白色屋顶住宅。图片来源：Shutterstock，取自[伯克利实验室](https://newscenter.lbl.gov/2019/08/14/cool-roofs-can-help-shield-californias-cities-against-heat-waves/)，2019 年。',
    es: 'Foto de la lista: casas de techo blanco en St. Petersburg, Florida. Crédito: Shutterstock, tomada de [Berkeley Lab](https://newscenter.lbl.gov/2019/08/14/cool-roofs-can-help-shield-californias-cities-against-heat-waves/), 2019.',
    fr: 'Photo de la liste : maisons aux toits blancs à St. Petersburg, en Floride. Crédit : Shutterstock, tirée de [Berkeley Lab](https://newscenter.lbl.gov/2019/08/14/cool-roofs-can-help-shield-californias-cities-against-heat-waves/), 2019.',
    ar: 'صورة القائمة: منازل ذات أسقف بيضاء في سانت بطرسبرغ، فلوريدا. المصدر: Shutterstock، من [مختبر بيركلي](https://newscenter.lbl.gov/2019/08/14/cool-roofs-can-help-shield-californias-cities-against-heat-waves/)، 2019.'
  },
  text: { en: `
# What is this?

A cool roof reflects sunlight instead of absorbing it, so less heat gets into the rooms below. The gap between a dark roof and a reflective one can pass 50°F when a summer afternoon pushes the dark one to 150°F, according to the [U.S. Department of Energy](https://web.archive.org/web/20260529055435/https://www.energy.gov/energysaver/cool-roofs). The [EPA](https://www.epa.gov/heatislands/using-cool-roofs-reduce-heat-islands) puts the payoff at 11 to 27 percent less peak cooling demand in homes with air conditioning, and peak indoor temperatures about 2 to 6°F lower in homes without it.

![A drawing of one building under the sun, split in two. On the left, a dark warm roof reflects 20 percent of the sunlight and the room below is red. On the right, a white cool roof reflects 80 percent and the room below stays pale.](incubator/cool-roofs/warm-roof-cool-roof.jpg 696x332) A warm roof and a cool roof. Image: Heat Island Group, Lawrence Berkeley National Laboratory, from [Cool Roofs FAQs](https://www.nrdc.org/sites/default/files/india-cool-roofs-faq-20200527.pdf), NRDC, May 2020.

We care about this because heat is a social inequality problem. Heat killed about 489,000 people a year between 2000 and 2019, by the [World Health Organization’s](https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health) count, and poor families without cooling are among the most exposed. Neighborhoods with dark roofs, heavy asphalt, and few trees trap more heat than the ones around them. The people who live there face bigger health risks, higher energy bills, and fewer ways to cool down.

We chose cool roofs because one fix does several jobs at once. It can lower a family’s bills, cut energy use, and make a home safer in a heat wave. People say yes to a solution that helps them right away.

The project supports SDG 10 (Reduced Inequalities), SDG 11 (Sustainable Cities and Communities), and SDG 13 (Climate Action).

# Impact

| What | How many |
| People who told us about heat where they live | 31 people in 20 countries and regions |
| New members who joined GenGaia through the UN forum | 30+ people from 15+ countries |
| Young people at the UN forum where we shared the project | 500+ people from 75+ countries |
| Views on our kickoff video | 1,500+ |
| Times featured on UN Web TV | 2 |

## Recognition

- The President of ECOSOC invited William Pan, GenGaia’s founder, to the UN ECOSOC Youth Forum 2026, where he took part as a delegate.
- The Learning Planet Institute accepted him as a Youth Fellow, and he represented the institute at the forum.
- The Learning Planet Festival 2026 approved our kickoff as an official event.

![A one-page letter with the emblem of the United Nations from the President of the Economic and Social Council, Lok Bahadur Thapa. It invites the reader to attend the 2026 ECOSOC Youth Forum in person at United Nations Headquarters in New York from 14 to 16 April 2026.](incubator/cool-roofs/invitation-letter.jpg 648x908) The invitation letter from the President of ECOSOC, March 7, 2026.

## Contributions

- Helped draft the LA Pathway to Peace Youth Declaration 2026, written with young people around the world in response to a UN Security Council resolution
- Contributed to the COP31 Youth Agenda
- Contributed to the first Youth Declaration for Nuclear Cooperation
- Joined the ECOSOC Youth Forum 2025 and UN General Assembly Week 2026 online
- Connected with Pasadena City Councilmember Tyron Hampton and the mayor’s office in Boise, Idaho
- Built relationships with students at Columbia University and youth climate NGOs around the world
- Explored a collaboration with the International Festival of Youth

# How it grew

| When | Where | What happened |
| April 2025 | UN ECOSOC Youth Forum 2025, online | William heard speakers from around the world say young people are shut out of climate decisions |
| July 2025 | Harvard Chan C-CHANGE Youth Summit, Boston | The cool roof idea began |
| January 2026 | Learning Planet Festival 2026, online | GenGaia launched with a cool roof kickoff |
| April 2026 | UN ECOSOC Youth Forum 2026, New York | We brought cool roofs to the UN and asked people about heat |
| May 2026 | Stanford SPICE U.S.-China Co-Lab, online | Our team finished a campaign for Pasadena and Shenzhen |
| May 2026 | Pasadena, California | We met with Councilmember Tyron Hampton and reached out to local groups |
| September 2026 | UN General Assembly Week, online | William joined climate events held during the week |

# Harvard Chan C-CHANGE Youth Summit

The idea began in July 2025 at the Harvard T.H. Chan School of Public Health. William worked in the summit’s policy and advocacy group, where students debated a green roof policy for a made-up city and he played the mayor. From scientists and policy experts, he learned that cool roofs and green roofs are simple ways to lower indoor heat and energy use. He also saw that the people hit hardest by heat are often the least equipped to adapt. That became the starting point for this project.

The summit is also where he met a transportation and climate advisor from the Boise mayor’s office, who taught the group how to bring an idea to elected officials.

# Learning Planet Festival 2026

GenGaia launched online on January 22, 2026, from 7:00 to 8:30 PM Pacific, with [Paint It White, Cool the Fight: GENGAIA Global Kickoff & Networking](https://www.learning-planet.org/event/paint-it-white-cool-the-fight-gengaia-global-kickoff-networking/). It was our first event with the Learning Planet Institute, which runs the festival each January with partners including UNESCO and UN University to celebrate the International Day of Education. The organizers counted more than 800 events and participants from over 190 countries that year.

The kickoff set two goals.

1. Reduce urban heat and climate inequality through youth-led cool roof action.
2. Build a worldwide collaboration network designed for youth, the next generation of climate leaders.

The session was made for youth, educators, and community partners. It was a place to share local heat problems, learn how GenGaia works, and plan the first cool roof projects. Afterward, William was accepted as a Learning Planet Institute Youth Fellow.

[Watch the five-minute kickoff video](https://youtu.be/I8yfYUIkULc)

![A web page of the Learning Planet projects platform with the title Paint It White, Cool the Fight: GENGAIA Global Kickoff & Networking, a description of the event, and a team of one: William Pan, GENGAIA founder, climate activist.](incubator/cool-roofs/kickoff-page.jpg 787x612) *Our kickoff on the Learning Planet projects platform.*

# UN ECOSOC Youth Forum 2026

In April 2026, William took cool roofs to UN Headquarters in New York. He spent three days in sessions and hallways, asking people what heat feels like where they live. [UN News](https://news.un.org/en/story/2026/04/1167306) covered the forum, which met under the theme “Innovate, Unite and Transform: Youth Shaping the Road to 2030.”

![William in a dark suit behind a podium with the words ECOSOC Youth Forum.](incubator/cool-roofs/podium.jpg 739x908) At the ECOSOC Youth Forum podium
![William seated in a large wood-paneled chamber, behind a sign that reads United States.](incubator/cool-roofs/chamber.jpg 680x908) In the Trusteeship Council Chamber
![William and two other participants at their desks, each holding an earpiece to one ear.](incubator/cool-roofs/listening.jpg 619x908) Listening in during a session

## Sessions attended

**Plenary meetings in the Trusteeship Council Chamber**

- April 14, the opening session on working with and for young people toward the 2030 Agenda
- April 15, Youth Leadership as a Critical Force in Shaping a Sustainable and Inclusive Future for All
- April 16, SDG 11 on Sustainable Cities and Communities

**Side events and regional meetings**

- North America Regional Meeting
- International Festival of Youth, hosted by the Federal Agency for Youth Affairs of the Russian Federation
- From Principles to Practice on the Youth Declaration for Nuclear Cooperation, hosted by the BRICS Youth Energy Agency
- Children and Youth Outcomes from COP30 and the Road to COP31, convened by the UNFCCC with the COP30 and COP31 Presidency Youth Climate Champions and YOUNGO

![A group of about twenty-five young people in suits and jackets, in front of a large mural.](incubator/cool-roofs/delegation.jpg 1211x898) William with the youth delegation at UN Headquarters.

## What people told us about heat

We asked people from different countries the same questions about urban heat and cool roofs. Through interviews and a short survey, 31 people in 20 countries and regions answered.

| Who | What they said |
| Kelver Darroux, delegate from Dominica | “It is extremely hot, and sometimes I say we’re living in hell.” |
| Navya K., undergraduate student in economics and political science, India | “There are home remedies that a lot of people who are living in poverty use to curb the heat in their areas, filling up pots of water and keeping it near their houses, which are basically slums.” |
| Delegate, Brazil | “We know the problem. We know the cause of the problem, but we need the solution and the implementation of the solutions now.” |
| Julia Middelhoff, Ambassador for Youth Education and Work, Netherlands | “You do see a shift between those who can afford insulation and more sustainable heating, and those who cannot.” |
| Nick, Munich, Germany | “It does exist, but is it apparent to people? No, it’s not affecting their daily lifestyle.” |
| Representative of the Australian delegation, asked if her country has an urban heat policy | “There quite possibly is, but I would have to ask my colleagues in our climate change department.” |
| Bright Y., sophomore from Shenzhen, China | “I love our weather, so it’s not a big issue.” |

The answers depended on how close people live to the heat. In India and Dominica, where the heat is inescapable, people answered right away and in physical detail. They described pots of water outside slum housing in Delhi and Mumbai, and rivers and waterfalls standing in for air conditioning in Dominica. In Germany and the Netherlands, where the problem is measured and documented, people called it real but hard to see in daily life. In China, a student from one of the densest urban regions on earth said heat was no issue in his community, because he lives outside the dense part.

That gap is the reason this project exists. Heat is felt locally, understood locally, and solved locally. When a government representative cannot say whether her own country has an urban heat policy, and a student in a wealthy city calls the problem someone else’s, communication has failed. Brazil put it most directly. The problem is known, the cause is known, and what remains is implementation.

## What our survey found

Sixteen people at the forum filled out our survey.

- 11 of 16 called climate inequality a prevalent issue in their community
- 10 of 16 had noticed more heat over the last five years
- 10 of 16 didn’t know what a cool roof was
- 1 of 16 could say their city had a policy on it
- 13 of 16 wanted to join GenGaia or learn more

## What we learned

**Climate work is people work.** Part of climate action is going out and meeting people. Only when you have the bravery to walk up to strangers, introduce yourself, and ask for their perspective can you build the collaborations that real climate action requires. Most of the international relationships GenGaia holds today began as a hallway conversation with someone we had never met.

![William and another participant stand face to face and look at something in their hands.](incubator/cool-roofs/talking.jpg 1211x888) *William talking with another participant between sessions.*

**The distance between what is said and what is done is where the work lives.** Almost every speech at the UN is read from a screen, and many of the commitments made in those rooms never reach the communities they describe. The forum still matters. Each country that commits publicly moves the baseline of what counts as acceptable, and that shift in international ethics gives youth organizations something concrete to hold governments to. GenGaia exists to close that distance from the ground up.

# Turning the idea into a local plan

## Stanford SPICE U.S.-China Co-Lab on Climate Solutions

In spring 2026, William and three teammates from the U.S. and China built a campaign called *Paint it White, Cool the Fight: Cool Roofs for a Cool World*. It paired Pasadena with the Futian District of Shenzhen and focused on low, flat-roofed buildings in both cities. The slides were in English with key words in Chinese, so one campaign could work in both places.

The campaign speaks to two groups.

- Homeowners can choose a cool roof when they repair or renovate.
- City officials can write cool roofs into building codes, subsidies, and rebuilding plans.

## Pasadena, California

William met Pasadena City Councilmember Tyron Hampton at the 710 Youth Summit, then walked him through the project on a video call on May 29, 2026. Hampton encouraged the idea and raised the practical questions that now guide our research.

- How long will the coating last under California sun and rain?
- Will it void the warranty on a roof built to last 25 to 30 years?
- Does it meet fire ratings?
- What does it cost, and will the property owner agree?

These questions matter because every roof is different. Many flat roofs can take a reflective coating. For asphalt shingles already on a house, the [Department of Energy](https://web.archive.org/web/20260529055435/https://www.energy.gov/energysaver/cool-roofs) advises against painting over them, since that can trap moisture and cost the owner the warranty. The best moment for those homes is when the roof is being replaced, because going cool at that point doesn’t have to cost more. That makes the rebuild after the January 2025 Eaton Fire an important chance for Pasadena.

We also opened conversations with San Gabriel Valley Habitat for Humanity and Dunn-Edwards Paints.

# UN ECOSOC Youth Forum 2025

A year before New York, William joined the 2025 forum online. The speakers there gave him the push to build something for young people who are left out of climate decisions.

## April 15, Youth Empowerment & Engagement for Sustainable Development, Columbia University

- **The SDGs are far behind, and education can speed them up.** Speakers said the goals won’t be reached until 2092 at the current pace. Dr. Livleen Kahlon of TERI described change in four steps, which are aware, adopt, practice, and change.
- **Youth are already part of the solution.** Forty percent of the world is under 24. Dr. Wendy Purcell called young people critical actors in innovation and noted how much is still closed to them. Dr. Sumie Song said cities should give students a lasting role on committees and in policy reform.
- **The gap also runs between countries.** Dr. Pramod Kumar Sharma of FEE said some countries lack the resources to train climate organizers, while others have the resources and lack the commitment. Young people in vulnerable communities get left out of the conversation, even though they carry the most exposure to the problem.

## April 16, Virtual Networking Reception, UN Youth Office

- **Misinformation and disinformation need different responses.** Disinformation is false information built to deceive. Misinformation spreads without anyone intending harm, often from people who believe it.
- **Every source has a standpoint.** Information now comes from so many places that verification has become its own skill.
- **Critical thinking is the best defense, and it depends on access.** Young people need the habit of questioning what they’re given and the resources to check it.

![A slide with the question Where are you from? Country, region, city? and a cloud of answers. The largest are Cyprus, United States, India, Chile, Antarctica, Nigeria, Hong Kong, Pakistan and Canada.](incubator/cool-roofs/where-from.jpg 1200x796) Where people joined from at the 2025 online networking reception, with 211 responses.

## April 17, Championing Youth Centrality: Co-creating Innovative Solutions for Livelihoods with, for, and by Young People

- **The numbers define the crisis.** Over the next decade, 1.2 billion young people will enter labor markets that are projected to create around 400 million jobs.
- **The gap comes from exclusion and inequality.** It depends on who gets access to training, to networks, and to the sectors that are growing.
- **Young people have to help shape the agenda.** That starts with believing them when they describe their own aspirations, what they consider dignified work, and where they see their futures going.

# What comes next

The next step is a first test roof. It needs the right building, a coating matched to its surface, an owner who says yes, and a year of temperature readings to show what changed. The research, the contacts, and the questions are ready. If you want to help take it further, join the Incubator at [gengaia.org](#incubator-register).

# Sources

- [Cool Roofs](https://web.archive.org/web/20260529055435/https://www.energy.gov/energysaver/cool-roofs), U.S. Department of Energy
- [Using Cool Roofs to Reduce Heat Islands](https://www.epa.gov/heatislands/using-cool-roofs-reduce-heat-islands), U.S. Environmental Protection Agency
- [Frequently Asked Questions: Cool Roofs](https://www.nrdc.org/sites/default/files/india-cool-roofs-faq-20200527.pdf), Natural Resources Defense Council, May 2020. Figure 1 by the Heat Island Group, Lawrence Berkeley National Laboratory
- [Heat and health](https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health), World Health Organization
- [Youth shape the road to 2030](https://news.un.org/en/story/2026/04/1167306), UN News, April 2026
- [Kickoff event page](https://www.learning-planet.org/event/paint-it-white-cool-the-fight-gengaia-global-kickoff-networking/), Learning Planet Festival 2026
- GenGaia interviews and survey at the UN ECOSOC Youth Forum, April 14 to 16, 2026
` }
});
