import type { CurriculumChapter } from './types';

/**
 * Verbal (English) Curriculum: 4 chapters numbered 1 to 4 (10 focused lessons).
 * Every idea builds step by step on the previous one. Every Reading Comprehension
 * walkthrough and quiz question carries a real short passage. Zero em dashes.
 */
export const VERBAL_CHAPTERS: CurriculumChapter[] = [
  {
    id: 'verbal-ch1-analogies',
    chapterNumber: 1,
    section: 'verbal',
    title: 'Verbal Analogies',
    summary: 'Turn every word pair into one strict bridge sentence, lock the direction, and match the exact relationship.',
    relatedTopic: 'analogy',
    lessons: [
      {
        id: 'verbal-1-1-bridge',
        number: '1.1',
        title: 'The Bridge Sentence & Direction Lock',
        goal: 'Stop guessing by "vibe." Build one exact sentence linking Word A to Word B and reject reversed distractors immediately.',
        estMinutes: 5,
        interactiveLab: 'analogy_bridge',
        steps: [
          {
            id: 'v1-1-s1',
            title: 'Write One Exact Bridge Sentence',
            explanation:
              'Analogies punish vague associations like "both are about school." Instead, connect the **first word** to the **second word** with a short, specific verb phrase: **"A is used by B"** or **"A causes B."**',
            miniExample: {
              problem: 'Stem pair: **SCALPEL : SURGEON**',
              solution: 'Bridge sentence: "A **scalpel** is a cutting tool used by a **surgeon**." Test each choice inside that exact sentence. Only **BRUSH : PAINTER** fits ("a brush is a tool used by a painter").',
            },
          },
          {
            id: 'v1-1-s2',
            title: 'Lock the Direction (A to B, Never B to A)',
            explanation:
              'Once your bridge works for the stem pair, keep **Word A** in slot 1 and **Word B** in slot 2. Do not rearrange the choice to make it sound right.',
            miniExample: {
              problem: 'If the stem is **HAMMER : NAIL** (tool -> object acted on), test **SCISSORS : PAPER** vs. **WOOD : SAW**.',
              solution: '**SCISSORS : PAPER** keeps the order (tool -> object cut). **WOOD : SAW** is flipped (object -> tool), so eliminate it immediately.',
            },
            trapWarning:
              'Qiyas almost always puts a true relationship in the **wrong direction** as one of the top distractors. Check order before anything else.',
          },
          {
            id: 'v1-1-s3',
            title: 'Match Part of Speech & Specificity',
            explanation:
              'If two options pass the bridge test, tighten the sentence. Check whether both words are **nouns, verbs, or adjectives**, and whether the second word is a **specific purpose** rather than just a broad category.',
            miniExample: {
              problem: 'Stem: **WHISPER : SHOUT** (verb : louder version of the same verb). Compare **TIPTOE : SPRINT** vs. **WALK : CAR**.',
              solution: 'Both **TIPTOE** and **SPRINT** are verbs showing intensity of movement, matching the exact grammar and relationship.',
            },
          },
        ],
        walkthrough: {
          problem: 'Choose the pair most similar to **THERMOMETER : TEMPERATURE**.',
          shortcutLabel: 'BRIDGE + ORDER',
          shortcutText: 'Lock **"A measures B."** Keep the instrument FIRST and the measured quantity SECOND.',
          steps: [
            {
              title: 'BUILD BRIDGE',
              body: '"A **thermometer** is an instrument that measures **temperature**."',
            },
            {
              title: 'CHECK DIRECTION',
              body: 'Reject **WEIGHT : SCALE** (reversed: quantity -> instrument). Match **BAROMETER : PRESSURE** (instrument -> quantity).',
            },
          ],
          correctValue: 'BAROMETER : PRESSURE',
        },
        quiz: [
          {
            id: 'vq-1-1-easy',
            difficulty: 'easy',
            prompt: '**PEN : WRITE** :: Choose the best match.',
            options: ['Book : Paper', 'Knife : Cut', 'Cut : Scissors', 'Chair : Wood'],
            correctIndex: 1,
            shortcutHint: 'Tool -> its main action.',
            explanation: 'A pen is used to write, and a knife is used to cut. **Cut : Scissors** is reversed.',
          },
          {
            id: 'vq-1-1-med',
            difficulty: 'medium',
            prompt: '**CHEF : KITCHEN** :: Choose the best match.',
            options: ['Pilot : Cockpit', 'Hospital : Doctor', 'Library : Book', 'Teacher : Chalk'],
            correctIndex: 0,
            shortcutHint: 'Profession -> workplace (in that order).',
            explanation: 'A chef works inside a kitchen; a pilot works inside a cockpit. **Hospital : Doctor** is reversed.',
          },
          {
            id: 'vq-1-1-hard',
            difficulty: 'hard',
            prompt: '**COMPASS : DIRECTION** :: Choose the best match.',
            options: ['Map : Road', 'Odometer : Distance', 'Driver : Speed', 'Clock : Wall'],
            correctIndex: 1,
            shortcutHint: 'Instrument -> exact quantity it measures.',
            explanation: 'A compass indicates direction, and an odometer measures distance. A clock measures **time**, not wall.',
          },
        ],
        relatedTopic: 'analogy',
      },
      {
        id: 'verbal-1-2-meaning-pairs',
        number: '1.2',
        title: 'Meaning & Intensity Pairs',
        goal: 'Master the four semantic analogy families: Synonyms, Antonyms, Degree/Intensity, and Category/Member.',
        estMinutes: 6,
        steps: [
          {
            id: 'v1-2-s1',
            title: 'Synonyms vs. Antonyms',
            explanation:
              'Start by asking whether the two words pull in the **same direction** (synonyms) or **opposite directions** (antonyms). On hard GAT questions, check if both words share the exact same tone (formal, positive, negative).',
            miniExample: {
              problem: '**ABUNDANT : SCARCE** vs. **STRETCH : EXTEND**',
              solution: '**ABUNDANT : SCARCE** are antonyms (plentiful vs. rare). **STRETCH : EXTEND** are synonyms (both mean make longer).',
            },
          },
          {
            id: 'v1-2-s2',
            title: 'Degree & Intensity (Mild to Extreme)',
            explanation:
              'Two synonyms can differ in **strength**. Decide whether Word A is **mild** and Word B is **extreme** (hungry : starving), or **extreme** then **mild** (furious : annoyed). The matching choice must move in the exact same intensity direction.',
            miniExample: {
              problem: 'Stem: **COOL : FREEZING** (mild cold -> extreme cold). Test **WARM : SCORCHING** vs. **BOILING : HOT**.',
              solution: '**WARM : SCORCHING** goes mild -> extreme. **BOILING : HOT** goes extreme -> mild, so it fails the direction lock.',
            },
            trapWarning:
              'Many students pick any pair of temperature words without checking whether the intensity goes **UP** or **DOWN**.',
          },
          {
            id: 'v1-2-s3',
            title: 'Category / Member & Descriptive Pairs',
            explanation:
              'In **Category/Member**, one word is a specific example of a broader group (**PALM : TREE**). In **Descriptive**, one word states a classic trait of the other (**SNOW : WHITE** or **DESERT : ARID**). Always keep "specific -> broad" vs. "broad -> specific" locked.',
            miniExample: {
              problem: 'Stem: **ROSE : FLOWER** (specific member -> broad category).',
              solution: 'Match with **EAGLE : BIRD** (an eagle is a type of bird), NOT **FRUIT : APPLE** (broad -> specific).',
            },
          },
        ],
        walkthrough: {
          problem: 'Choose the pair most similar to **CONCISE : WORDY**.',
          shortcutLabel: 'ANTONYM CHECK',
          shortcutText: 'Concise = brief, wordy = too many words. Lock **adjective : opposite adjective**.',
          steps: [
            {
              title: 'IDENTIFY RELATIONSHIP',
              body: '**CONCISE** (short and clear) and **WORDY** (using too many words) are direct **antonyms**.',
            },
            {
              title: 'MATCH GRAMMAR & TONE',
              body: 'Eliminate synonyms and nouns. **CANDID : DECEPTIVE** matches as direct opposite adjectives.',
            },
          ],
          correctValue: 'CANDID : DECEPTIVE',
        },
        quiz: [
          {
            id: 'vq-1-2-easy',
            difficulty: 'easy',
            prompt: '**WHISPER : SHOUT** :: Choose the best match.',
            options: ['Walk : Sprint', 'Read : Book', 'Cold : Ice', 'Smile : Face'],
            correctIndex: 0,
            shortcutHint: 'Mild version -> extreme version.',
            explanation: 'Whispering is a quiet form of shouting; walking is a mild form of sprinting.',
          },
          {
            id: 'vq-1-2-med',
            difficulty: 'medium',
            prompt: '**SPARROW : BIRD** :: Choose the best match.',
            options: ['Animal : Lion', 'Salmon : Fish', 'Tree : Leaf', 'Rose : Garden'],
            correctIndex: 1,
            shortcutHint: 'Specific member -> category.',
            explanation: 'A sparrow is a type of bird; a salmon is a type of fish. **Animal : Lion** is reversed.',
          },
          {
            id: 'vq-1-2-hard',
            difficulty: 'hard',
            prompt: '**FRUGAL : EXTRAVAGANT** :: Choose the best match.',
            options: ['Thrifty : Careful', 'Timid : Bold', 'Wealth : Poor', 'Quiet : Loudness'],
            correctIndex: 1,
            shortcutHint: 'Adjective : opposite adjective.',
            explanation: 'Frugal (careful with money) is the opposite of extravagant (wasteful), just as timid is the opposite of bold. The other opposite pairs mix parts of speech.',
          },
        ],
        relatedTopic: 'analogy',
      },
      {
        id: 'verbal-1-3-structure-pairs',
        number: '1.3',
        title: 'Action & Structure Pairs',
        goal: 'Distinguish Part-Whole, Cause-Effect, Process Steps, Tool/User, and Protection pairs under time pressure.',
        estMinutes: 6,
        steps: [
          {
            id: 'v1-3-s1',
            title: 'Part to Whole vs. Material Made Of',
            explanation:
              'A **part** is one structural component you can point to (**WHEEL : BICYCLE**, **STRING : GUITAR**). A **material** is the raw substance the object is built from (**GLASS : BOTTLE**, **WOOD : DESK**). Do not confuse the two.',
            miniExample: {
              problem: 'Stem: **CHAPTER : BOOK**',
              solution: 'A chapter is a structural **part** of a book (matches **VERSE : POEM**), not the raw material a book is made of.',
            },
          },
          {
            id: 'v1-3-s2',
            title: 'Cause & Effect vs. Ordered Process',
            explanation:
              'In **Cause & Effect**, A triggers B automatically (**DROUGHT : FAMINE**, **SPARK : FIRE**). In **Process**, a person does step A and then deliberately moves to step B (**PLANT : HARVEST**, **COOK : SERVE**).',
            miniExample: {
              problem: 'Test **CARELESSNESS : ERROR** vs. **DRAFT : PUBLISH**.',
              solution: 'Carelessness **causes** an error (Cause -> Effect). Drafting comes **before** publishing in a workflow (Step 1 -> Step 2).',
            },
            trapWarning:
              'Never flip Cause -> Effect into Effect -> Cause (for example, choosing **HUNGER : FASTING** to match **DROUGHT : FAMINE**).',
          },
          {
            id: 'v1-3-s3',
            title: 'Protection & Function Pairs',
            explanation:
              'When an object blocks or prevents a threat, lock **"A protects against B"** (**UMBRELLA : RAIN**, **HELMET : IMPACT**, **VACCINE : DISEASE**).',
            miniExample: {
              problem: 'Stem: **SHIELD : ARROW**',
              solution: 'Bridge: "A shield protects against an arrow." Match with **ARMOR : SWORD** or **SUNSCREEN : SUNBURN**.',
            },
          },
        ],
        walkthrough: {
          problem: 'Choose the pair most similar to **VACCINE : DISEASE**.',
          shortcutLabel: 'PROTECTION LOCK',
          shortcutText: 'Ask: "Does A **prevent or block** B?" Keep protector FIRST and threat SECOND.',
          steps: [
            {
              title: 'STATE RELATIONSHIP',
              body: 'A **vaccine** protects the body against **disease**.',
            },
            {
              title: 'MATCH FUNCTION',
              body: '**INSULATION : HEAT LOSS** and **HELMET : INJURY** match protector -> threat. Reject **DOCTOR : CLINIC** (person -> place).',
            },
          ],
          correctValue: 'HELMET : INJURY',
        },
        quiz: [
          {
            id: 'vq-1-3-easy',
            difficulty: 'easy',
            prompt: '**LEAF : TREE** :: Choose the best match.',
            options: ['Petal : Flower', 'Forest : Wood', 'Fruit : Sweet', 'Water : Drink'],
            correctIndex: 0,
            shortcutHint: 'Structural part -> whole.',
            explanation: 'A leaf is a natural part of a tree; a petal is a natural part of a flower.',
          },
          {
            id: 'vq-1-3-med',
            difficulty: 'medium',
            prompt: '**EXHAUSTION : OVERWORK** :: Choose the best match.',
            options: ['Spark : Fire', 'Flood : Heavy Rain', 'Study : Grade', 'Rain : Umbrella'],
            correctIndex: 1,
            shortcutHint: 'Notice the order: **EFFECT : CAUSE**.',
            explanation: 'Exhaustion is **caused by** overwork; a flood is **caused by** heavy rain. **Spark : Fire** is reversed (Cause -> Effect).',
          },
          {
            id: 'vq-1-3-hard',
            difficulty: 'hard',
            prompt: '**SOW : HARVEST** :: Choose the best match.',
            options: ['Rehearse : Perform', 'Drought : Hunger', 'Wheel : Car', 'Glove : Cold'],
            correctIndex: 0,
            shortcutHint: 'Deliberate step 1 -> step 2.',
            explanation: 'You sow crops first and harvest them later; you rehearse a show first and perform it later.',
          },
        ],
        relatedTopic: 'analogy',
      },
    ],
  },
  {
    id: 'verbal-ch2-reading',
    chapterNumber: 2,
    section: 'verbal',
    title: 'Reading Comprehension',
    summary: 'Read passages for structure first, locate exact proof lines, track pronouns, and cut the 4 Qiyas wrong-answer traps.',
    relatedTopic: 'reading_comprehension',
    lessons: [
      {
        id: 'verbal-2-1-structure',
        number: '2.1',
        title: 'Structural Skimming & Main Idea',
        goal: 'Extract the main point of any passage in 30 seconds by reading paragraph anchors instead of memorizing details.',
        estMinutes: 6,
        steps: [
          {
            id: 'v2-1-s1',
            title: 'Read the First and Last Sentences of Each Paragraph',
            explanation:
              'Authors introduce their main claim in the **opening sentence** and summarize or pivot in the **closing sentence**. The middle sentences are almost always supporting examples or numbers you can return to later.',
            miniExample: {
              problem: 'A paragraph opens: "Urban trees reduce city temperatures significantly." Then lists three park measurements. It closes: "Expanding shade canopies is therefore one of the cheapest cooling policies."',
              solution: 'Main idea: Urban trees are a cost-effective way to lower city heat. You did not need to memorize any park measurement to answer a main-idea question.',
            },
          },
          {
            id: 'v2-1-s2',
            title: 'Track Contrast Words for Author Shifts',
            explanation:
              'Whenever you see **however, yet, although, despite, or in contrast**, circle it mentally. Qiyas loves asking questions right after a shift because the author usually disagrees with the earlier idea.',
            miniExample: {
              problem: '"Early batteries were heavy and drained quickly. **However**, lithium designs cut weight in half while doubling lifespan."',
              solution: 'The paragraph is NOT saying batteries are weak; the author uses **However** to pivot toward how lithium improved them.',
            },
            trapWarning:
              'A wrong main-idea choice often copies a true fact from **one single detail sentence** instead of summarizing the whole passage.',
          },
        ],
        walkthrough: {
          problem:
            'Passage: "Deserts are often imagined as lifeless wastelands. In reality, many desert animals survive extreme heat by shifting their schedules entirely to the night. Kangaroo rats rarely drink liquid water, extracting moisture directly from dry seeds. **Thus**, desert ecosystems rely on specialized adaptations rather than abundance."\n\nQuestion: What is the **main idea** of this passage?',
          shortcutLabel: 'ANCHOR + PIVOT',
          shortcutText: 'Combine the pivot (**"In reality"**) with the conclusion (**"Thus"**). Ignore the single kangaroo-rat example.',
          steps: [
            {
              title: 'READ ANCHORS',
              body: 'Opening claim challenged ("often imagined as lifeless"). Final sentence states the core point: "specialized adaptations rather than abundance."',
            },
            {
              title: 'ELIMINATE NARROW CHOICES',
              body: 'Cut any option mentioning **only** kangaroo rats. Pick the choice describing how desert species survive via **special adaptations**.',
            },
          ],
          correctValue: 'Desert life survives through specialized adaptations.',
        },
        quiz: [
          {
            id: 'vq-2-1-easy',
            difficulty: 'easy',
            passage:
              'Public libraries once focused solely on lending printed books. Today, they serve as community hubs offering free internet, coding workshops, and quiet workspaces. By adapting to modern needs, libraries remain vital institutions.',
            prompt: 'What is the **main idea** of the passage?',
            options: [
              'Printed books are no longer read anywhere',
              'Libraries stay relevant by expanding services beyond books',
              'Coding workshops are expensive to host',
              'Free internet caused libraries to close',
            ],
            correctIndex: 1,
            shortcutHint: 'Match the closing sentence: "adapting to modern needs, libraries remain vital."',
            explanation: 'The passage contrasts old book-lending with modern services to show libraries stayed relevant by adapting.',
          },
          {
            id: 'vq-2-1-med',
            difficulty: 'medium',
            passage:
              'Coral reefs cover less than one percent of the ocean floor, yet they shelter nearly a quarter of all marine species. Rising sea temperatures force corals to expel the algae that feed them, turning reefs pale and fragile. Protecting coastal water quality gives damaged reefs a stronger chance to recover.',
            prompt: 'Which title best fits this passage?',
            options: [
              'Why Fish Prefer Cold Rivers',
              'The Hidden Importance and Vulnerability of Coral Reefs',
              'How to Build Artificial Reefs in Deep Water',
              'A Complete History of Ocean Currents',
            ],
            correctIndex: 1,
            shortcutHint: 'A strong title covers ALL three sentences (value + threat + recovery).',
            explanation: 'Only option B captures both the ecological importance (shelter 25% of marine species) and vulnerability (rising temperatures).',
          },
          {
            id: 'vq-2-1-hard',
            difficulty: 'hard',
            passage:
              'Most students assume longer study sessions produce better exam scores. However, cognitive research shows that spacing review across shorter daily blocks strengthens long-term recall. Cramming for six straight hours creates familiarity with notes, not reliable memory under test pressure.',
            prompt: 'What is the author mainly arguing?',
            options: [
              'Students should never take notes during class',
              'Six hours of cramming guarantees top scores',
              'Spaced, shorter study sessions beat long cramming for recall',
              'Exam pressure eliminates all memory regardless of preparation',
            ],
            correctIndex: 2,
            shortcutHint: 'Follow the pivot after "However."',
            explanation: 'The author contrasts the myth (longer sessions) with research showing spaced short review builds stronger recall.',
          },
        ],
        relatedTopic: 'reading_comprehension',
      },
      {
        id: 'verbal-2-2-proof-inference',
        number: '2.2',
        title: 'Detail Proof, Pronouns & Safe Inference',
        goal: 'Answer specific detail, pronoun reference, and inference questions by pointing directly to one sentence of proof.',
        estMinutes: 6,
        steps: [
          {
            id: 'v2-2-s1',
            title: 'Scan for Keywords & Match Paraphrases',
            explanation:
              'For detail questions, read the **question first**, grab a unique keyword (a year, name, or technical noun), and jump straight to that sentence. The right choice will **paraphrase** that line instead of repeating unrelated words.',
            miniExample: {
              problem: 'Text: "Solar panels convert roughly 20 percent of incoming sunlight into electricity."',
              solution: 'A valid paraphrase is: "About **one-fifth** of the sunlight hitting a panel becomes electrical power."',
            },
          },
          {
            id: 'v2-2-s2',
            title: 'Pronoun Substitution Test',
            explanation:
              'To find what **it, they, this, or its** refers to, plug each candidate noun from the **previous clause/sentence** directly into the slot and read aloud. Check both **singular/plural agreement** and **meaning**.',
            miniExample: {
              problem: '"Engineers tested three **bridges** during heavy wind, and **they** showed zero structural shift."',
              solution: 'Replace **they** with "engineers" (nonsense: people do not have structural shift) vs. "**three bridges**" (exact match!).',
            },
          },
          {
            id: 'v2-2-s3',
            title: 'Keep Inferences One Tiny Step from the Text',
            explanation:
              'An **inference** is NOT a wild guess or outside school fact. It is a logical conclusion forced directly by two stated facts in the passage.',
            miniExample: {
              problem: 'Text: "All trains depart strictly at 7:00 a.m. Khalid arrived at the station at 7:15 a.m."',
              solution: 'Safe inference: Khalid **missed** the train. Unsafe leap: Khalid woke up late because his alarm broke.',
            },
          },
        ],
        walkthrough: {
          problem:
            'Passage: "When the printing press reached Europe in the 1450s, book prices fell dramatically. Before **this**, copying a single manuscript took monks several months by hand. Lower costs allowed merchants and students, not only nobles, to read widely."\n\nQuestion: What does the word **"this"** refer to?',
          shortcutLabel: 'SUBSTITUTE & CHECK',
          shortcutText: 'Replace **"this"** with the event from the previous sentence and verify cause-and-effect.',
          steps: [
            {
              title: 'CHECK PREVIOUS SENTENCE',
              body: 'Event: "the printing press reached Europe" (causing book prices to fall).',
            },
            {
              title: 'PLUG IT IN',
              body: '"Before **the arrival of the printing press**, copying a single manuscript took monks several months." Exact grammatical and logical fit.',
            },
          ],
          correctValue: 'The arrival of the printing press in Europe',
        },
        quiz: [
          {
            id: 'vq-2-2-easy',
            difficulty: 'easy',
            passage:
              'Astronomers use radio telescopes to detect faint signals from distant galaxies. Unlike optical telescopes, **they** can observe space through thick dust clouds and during daylight hours.',
            prompt: 'What does the pronoun **"they"** refer to?',
            options: ['Astronomers', 'Radio telescopes', 'Distant galaxies', 'Dust clouds'],
            correctIndex: 1,
            shortcutHint: 'Contrast clue: "Unlike optical telescopes, ____..."',
            explanation: 'Optical telescopes are directly contrasted with **radio telescopes**, so "they" refers to radio telescopes.',
          },
          {
            id: 'vq-2-2-med',
            difficulty: 'medium',
            passage:
              'During the 19th century, glass windows were expensive because factories produced them slowly. Once automated sheet-glass machines arrived in 1903, homes quickly shifted from tiny panes to large sunlit windows.',
            prompt: 'According to the passage, why were glass windows rare in homes before 1903?',
            options: [
              'Glass was banned by city governments',
              'Slow production kept prices high',
              'Homeowners preferred dark rooms',
              'Sunlight damaged wooden walls',
            ],
            correctIndex: 1,
            shortcutHint: 'Match the line right after "because."',
            explanation: 'The text directly states windows were expensive because factories produced them slowly.',
          },
          {
            id: 'vq-2-2-hard',
            difficulty: 'hard',
            passage:
              'The island town relies on a single ferry line for groceries and medical supplies. Last winter, heavy fog halted ferry crossings for nine straight days, prompting the council to approve a permanent food storage warehouse.',
            prompt: 'What can be **safely inferred** from the passage?',
            options: [
              'The town already had several emergency airports',
              'Fog never happens in the summer',
              'The nine-day halt left the town vulnerable to supply shortages',
              'The ferry line was permanently shut down',
            ],
            correctIndex: 2,
            shortcutHint: '1 tiny logical step: single ferry + 9-day halt + built storage warehouse.',
            explanation: 'Approving a permanent warehouse right after the halt implies the disruption threatened the town supply.',
          },
        ],
        relatedTopic: 'reading_comprehension',
      },
      {
        id: 'verbal-2-3-traps',
        number: '2.3',
        title: 'Eliminating the 4 Qiyas Wrong-Answer Traps',
        goal: 'Cross out tricky distractors fast by spotting Extreme Language, Out-of-Scope claims, Reversed Cause, and Half-True options.',
        estMinutes: 5,
        steps: [
          {
            id: 'v2-3-s1',
            title: 'Trap 1 & Trap 2: Too Extreme and Out of Scope',
            explanation:
              'Authors usually write cautiously ("often", "may", "can", "some"). Distractors exaggerate with **always, never, only, all, completely, impossible**. Similarly, **Out-of-Scope** choices may sound completely true in real life, yet the passage never mentions them.',
            miniExample: {
              problem: 'Text: "Regular walking **can** improve sleep quality." Test option: "Walking is the **only** cure for insomnia."',
              solution: 'Eliminate immediately: "**only** cure" exaggerates "can improve."',
            },
          },
          {
            id: 'v2-3-s2',
            title: 'Trap 3 & Trap 4: Reversed Cause and Half-True',
            explanation:
              'A **Reversed Cause** option swaps X and Y ("poor harvests caused the drought"). A **Half-True** option starts accurately with a quote from the passage and slips **one false word** at the end.',
            miniExample: {
              problem: 'Text: "Heavy rainfall slowed traffic and closed two downtown tunnels." Test: "Heavy rainfall closed all highways across the city."',
              solution: 'First half matches ("Heavy rainfall closed"), second half fails ("all highways" vs. "two downtown tunnels"). Cut it.',
            },
            trapWarning:
              'Always read every option **to the very last word**. Qiyas hides the poison word in the final three words of a Half-True distractor.',
          },
        ],
        walkthrough: {
          problem:
            'Passage: "City bike lanes can reduce short car trips and lower local emissions when properly connected to transit stations." \n\nQuestion: Which statement matches the author?',
          shortcutLabel: 'SPOT HEDGED LANGUAGE',
          shortcutText: 'Cut options with **always, never, completely, every**. Keep the choice matching **"can reduce... when properly connected."**',
          steps: [
            {
              title: 'CHECK FOR EXTREME WORDS',
              body: 'Reject "Bike lanes **completely eliminate** city traffic" (Too Extreme).',
            },
            {
              title: 'VERIFY EVERY DETAIL',
              body: 'Keep "Connected bike lanes **help cut** short car trips." Exact paraphrase of the passage.',
            },
          ],
          correctValue: 'Connected bike lanes help cut short car trips.',
        },
        quiz: [
          {
            id: 'vq-2-3-easy',
            difficulty: 'easy',
            passage:
              'Caffeine temporarily blocks fatigue signals in the brain, which helps some drivers stay alert on long routes. However, it cannot replace actual sleep.',
            prompt: 'Which option accurately reflects the passage?',
            options: [
              'Caffeine permanently cures exhaustion',
              'Caffeine helps alertness briefly but does not replace sleep',
              'All drivers refuse to drink coffee',
              'Sleep is unnecessary on long routes',
            ],
            correctIndex: 1,
            shortcutHint: 'Cut "permanently," "All," and "unnecessary."',
            explanation: 'Option B accurately paraphrases both sentences without adding extreme claims.',
          },
          {
            id: 'vq-2-3-med',
            difficulty: 'medium',
            passage:
              'Vertical farming grows leafy greens indoors using stacked trays and LED lights. It uses up to 90 percent less water than open fields, though electricity expenses remain high.',
            prompt: 'Which claim is **NOT** supported by the passage?',
            options: [
              'Vertical farms stack trays indoors',
              'Vertical farming saves significant water',
              'Electricity costs remain a challenge',
              'Vertical farms grow wheat cheaply worldwide',
            ],
            correctIndex: 3,
            shortcutHint: 'Find the Out-of-Scope detail ("wheat cheaply").',
            explanation: 'The passage only mentions leafy greens and states electricity costs remain high, so option D contradicts and goes out of scope.',
          },
          {
            id: 'vq-2-3-hard',
            difficulty: 'hard',
            passage:
              'Low rainfall reduced reservoir levels across the region, prompting water authorities to limit lawn watering during peak afternoon hours.',
            prompt: 'Identify the **Reversed Cause** trap among these options.',
            options: [
              'Authorities restricted afternoon watering due to dropping reservoirs',
              'Dropping reservoir levels caused less rainfall across the region',
              'Reservoir levels fell after limited rainfall',
              'Peak afternoon lawn watering was restricted',
            ],
            correctIndex: 1,
            shortcutHint: 'Ask: Did the reservoirs cause the rain, or did rain affect the reservoirs?',
            explanation: 'Option B flips cause and effect: low rainfall lowered reservoirs, not the reverse.',
          },
        ],
        relatedTopic: 'reading_comprehension',
      },
    ],
  },
  {
    id: 'verbal-ch3-completion',
    chapterNumber: 3,
    section: 'verbal',
    title: 'Sentence Completion',
    summary: 'Read signal words to lock tone (+ or -), predict your own word before glancing at options, and solve two-blank prompts fast.',
    relatedTopic: 'sentence_completion',
    lessons: [
      {
        id: 'verbal-3-1-signals',
        number: '3.1',
        title: 'Polarity (+ / -) & Signal Words',
        goal: 'Predict the exact meaning and tone of a blank from signal words BEFORE scanning choices.',
        estMinutes: 5,
        steps: [
          {
            id: 'v3-1-s1',
            title: 'Contrast Signals Flip the Polarity (+ to -)',
            explanation:
              'Words like **but, although, however, despite, yet, instead of, whereas, unlike** act like a minus sign. If the known half of the sentence is **positive (+)**, the blank MUST be **negative (-)**.',
            miniExample: {
              problem: '"**Although** the bridge looked ______, it withstood the strongest storm in decades."',
              solution: '"Withstood the storm" is **(+)**. "Although" flips polarity, so predict a **(-)** word like **fragile** or **weak**.',
            },
          },
          {
            id: 'v3-1-s2',
            title: 'Cause-and-Effect Signals Keep the Logic Consistent',
            explanation:
              'Words like **because, since, therefore, thus, hence, so, as a result** tell one straight logical story. Definition clues (commas, colons, "which means") and examples ("such as", "for instance") simply restate the blank.',
            miniExample: {
              problem: '"**Because** the manual was ______, new employees finished setup in minutes."',
              solution: 'Finishing quickly is **(+)**, so the manual must be **(+)** (predict: **clear** or **straightforward**).',
            },
            trapWarning:
              'Do NOT plug in each choice just to see what "sounds smooth." Your ear falls for grammatically smooth opposites.',
          },
        ],
        walkthrough: {
          problem: '**Despite** his ______ background, the engineer mastered the new software within a single weekend.',
          shortcutLabel: 'FLIP POLARITY',
          shortcutText: '"**Despite**" flips **mastered quickly (+)** into a **(-)** blank meaning **non-technical / limited**.',
          steps: [
            {
              title: 'MARK SIGNAL WORD',
              body: '**Despite** = contrast trigger (opposite halves).',
            },
            {
              title: 'PREDICT & MATCH',
              body: 'Mastered quickly (+) demands a contrasting background (-) such as **nontechnical / limited**.',
            },
          ],
          correctValue: 'nontechnical',
        },
        quiz: [
          {
            id: 'vq-3-1-easy',
            difficulty: 'easy',
            prompt: '**Because** the weather forecast predicted heavy hail, drivers parked their cars in ______ garages.',
            options: ['open', 'covered', 'crowded', 'distant'],
            correctIndex: 1,
            shortcutHint: 'Cause -> logical protection.',
            explanation: 'Heavy hail damages cars, so drivers logically choose **covered** garages.',
          },
          {
            id: 'vq-3-1-med',
            difficulty: 'medium',
            prompt: 'The speaker used clear examples, **yet** his conclusion remained surprisingly ______.',
            options: ['vivid', 'simple', 'vague', 'persuasive'],
            correctIndex: 2,
            shortcutHint: '"Yet" flips "clear" (+) to (-).',
            explanation: '"Yet" signals contrast with "clear," so the conclusion must be **vague**.',
          },
          {
            id: 'vq-3-1-hard',
            difficulty: 'hard',
            prompt: 'Rather than ______ the criticism, the manager thanked the team for pointing out real flaws.',
            options: ['welcoming', 'dismissing', 'analyzing', 'recording'],
            correctIndex: 1,
            shortcutHint: '"Rather than" contrasts with "thanked the team."',
            explanation: 'Thanking critics contrasts directly with **dismissing** (rejecting) their criticism.',
          },
        ],
        relatedTopic: 'sentence_completion',
      },
      {
        id: 'verbal-3-2-two-blank',
        number: '3.2',
        title: 'Two-Blank Sentences & Pivot Elimination',
        goal: 'Eliminate wrong pairs in seconds by locking the easier blank first.',
        estMinutes: 5,
        steps: [
          {
            id: 'v3-2-s1',
            title: 'Always Attack the Easier Blank First',
            explanation:
              'In a two-blank question, one blank almost always has a sharper clue directly beside it. Solve that **one blank**, cross out every choice pair that misses it, and usually only 1 option survives.',
            miniExample: {
              problem: '"The coach remained ______ during the defeat, **refusing** to ______ the players publicly."',
              solution: 'Start with blank 2: a good coach refuses to **blame** (not praise) players. Instantly kill options with "praise," "reward," or "thank."',
            },
          },
          {
            id: 'v3-2-s2',
            title: 'Check the Relationship Between the Two Blanks',
            explanation:
              'After eliminating options on blank 1, read the full sentence with **both** surviving words together. Confirm the connector (**because, although, and**) connects the two ideas logically.',
            miniExample: {
              problem: '"**Even though** the lecture sounded ______ at first, its examples made the concept ______."',
              solution: 'Contrast pair needed: **complex / clear** (or **dry / engaging**). Reject **boring / dull** (same polarity).',
            },
          },
        ],
        walkthrough: {
          problem: '**Because** the early evidence was ______, the researchers decided to ______ the study before publishing.',
          shortcutLabel: 'LOCK BLANK 1',
          shortcutText: 'Why hold back publishing? Only because evidence is **weak / inconclusive**. Then blank 2 must mean **repeat / verify**.',
          steps: [
            {
              title: 'CHECK SIGNAL',
              body: '**Because** = both blanks form one logical cause-and-effect chain.',
            },
            {
              title: 'ELIMINATE PAIRS',
              body: 'Reject positive first blanks like "flawless" or "decisive." Match **inconclusive / repeat**.',
            },
          ],
          correctValue: 'inconclusive / repeat',
        },
        quiz: [
          {
            id: 'vq-3-2-easy',
            difficulty: 'easy',
            prompt: 'To save time, the chef ______ the recipe by removing ______ steps.',
            options: ['complicated / simple', 'simplified / unnecessary', 'extended / essential', 'ruined / healthy'],
            correctIndex: 1,
            shortcutHint: '"To save time" tells you both blanks cut clutter.',
            explanation: 'Removing **unnecessary** steps **simplifies** a recipe to save time.',
          },
          {
            id: 'vq-3-2-med',
            difficulty: 'medium',
            prompt: '**Although** the desert looks ______ from a distance, closer inspection reveals ______ plant life.',
            options: ['lush / scarce', 'barren / diverse', 'crowded / empty', 'dry / zero'],
            correctIndex: 1,
            shortcutHint: '"Although" forces opposite blanks (- then +).',
            explanation: 'Barren (lifeless) contrasts directly with diverse (varied) plant life.',
          },
          {
            id: 'vq-3-2-hard',
            difficulty: 'hard',
            prompt: 'Far from being ______, the new policy ______ delays by cutting paperwork in half.',
            options: ['helpful / caused', 'ineffective / reduced', 'popular / doubled', 'simple / created'],
            correctIndex: 1,
            shortcutHint: '"Far from being X" = the opposite of X.',
            explanation: 'Cutting paperwork in half **reduced** delays, which proves the policy was far from **ineffective**.',
          },
        ],
        relatedTopic: 'sentence_completion',
      },
    ],
  },
  {
    id: 'verbal-ch4-error',
    chapterNumber: 4,
    section: 'verbal',
    title: 'Contextual Error',
    summary: 'Spot the single bold word that breaks sentence meaning using clause splitting, antonym swaps, and lookalike checks.',
    relatedTopic: 'contextual_error',
    lessons: [
      {
        id: 'verbal-4-1-antonym-swap',
        number: '4.1',
        title: 'Clause-Splitting & The Antonym Swap',
        goal: 'Ignore grammar distractions and isolate the single word whose opposite fixes the whole sentence.',
        estMinutes: 5,
        steps: [
          {
            id: 'v4-1-s1',
            title: 'Split the Sentence at Connectors',
            explanation:
              'Contextual Error sentences are **grammatically valid**. One highlighted word simply gives the wrong meaning. Split the sentence at commas or connectors (**because, so, but, although, in order to**) and compare the tone of each half.',
            miniExample: {
              problem: '"**To preserve** fresh water during the drought, citizens were asked to **waste** every drop."',
              solution: 'Half 1 ("preserve during drought") wants **less** water used. Half 2 ("waste") breaks it immediately.',
            },
          },
          {
            id: 'v4-1-s2',
            title: 'Run the Antonym Swap Test',
            explanation:
              'For each bold word, mentally replace it with its **opposite**. The moment one swap makes the entire sentence click naturally, you found the error.',
            miniExample: {
              problem: '"Regular **exercise** **weakens** the heart and **improves** stamina."',
              solution: 'Swap **weakens** with **strengthens**: "Regular exercise strengthens the heart and improves stamina." Instant match!',
            },
            trapWarning:
              'Never pick a word just because it sounds "advanced" or unfamiliar. Test the **logic** of adjectives and verbs around connectors first.',
          },
        ],
        walkthrough: {
          problem: 'Find the contextual error: "The bridge was **closed** for **urgent** repairs after engineers declared the structure completely **safe**."',
          shortcutLabel: 'ANTONYM SWAP',
          shortcutText: 'Swap the final adjective: **safe** -> **unsafe**. Both halves now agree.',
          steps: [
            {
              title: 'SPLIT AT "AFTER"',
              body: 'Half 1: bridge closed for urgent repairs (danger signal).',
            },
            {
              title: 'SWAP OPPOSITE',
              body: 'Engineers would only force urgent closure if it were **unsafe**, so **safe** is the contextual error.',
            },
          ],
          correctValue: 'safe',
        },
        quiz: [
          {
            id: 'vq-4-1-easy',
            difficulty: 'easy',
            prompt: 'Which bold word breaks the sentence: "He **packed** a heavy **winter** coat because the forecast promised **scorching** temperatures."',
            options: ['packed', 'winter', 'scorching', 'temperatures'],
            correctIndex: 2,
            shortcutHint: 'Swap scorching -> freezing.',
            explanation: 'A heavy winter coat is for freezing weather, not **scorching** (extremely hot) temperatures.',
          },
          {
            id: 'vq-4-1-med',
            difficulty: 'medium',
            prompt: 'Which bold word breaks the sentence: "Good **listeners** keep **interrupting** others so they can **understand** every **detail**."',
            options: ['listeners', 'interrupting', 'understand', 'detail'],
            correctIndex: 1,
            shortcutHint: 'What do good listeners avoid doing?',
            explanation: 'Good listeners **listen patiently** instead of **interrupting** others.',
          },
          {
            id: 'vq-4-1-hard',
            difficulty: 'hard',
            prompt: 'Which bold word breaks the sentence: "**Although** the team **rehearsed** for months, their **opening** night performance was **flawless**, disappointing the director."',
            options: ['Although', 'rehearsed', 'opening', 'flawless'],
            correctIndex: 3,
            shortcutHint: 'Check both "Although" and "disappointing the director."',
            explanation: 'Months of rehearsal combined with "Although" and "disappointing" require a negative outcome (like **flawed** or **sloppy**), not **flawless**.',
          },
        ],
        relatedTopic: 'contextual_error',
      },
      {
        id: 'verbal-4-2-lookalikes',
        number: '4.2',
        title: 'Lookalike Words & Collocation Traps',
        goal: 'Catch subtle errors where Qiyas swaps similar-looking words or unnatural word pairs instead of direct opposites.',
        estMinutes: 5,
        steps: [
          {
            id: 'v4-2-s1',
            title: 'Watch High-Frequency Lookalike Pairs',
            explanation:
              'Not every error is a direct antonym. ZamaGAT and Qiyas frequently swap words that **look or sound alike**: **components** (parts) vs. **compounds** (chemical mixtures), **remember** (recall yourself) vs. **remind** (make someone else recall), **beside** (next to) vs. **between** (in the middle of two).',
            miniExample: {
              problem: '"Please **remember** me to submit the lab report before Friday."',
              solution: 'You cannot "remember someone." The correct verb is **remind** ("remind me to submit...").',
            },
          },
          {
            id: 'v4-2-s2',
            title: 'Check Exact Meaning & Collocations',
            explanation:
              'Ask whether the bold word actually fits the **noun beside it**: you **raise** a question (not grow it), **reach** a conclusion (not win it), **correct** a mistake (precise vs. **accurate** measurement), and **absorb** water (not digest it).',
            miniExample: {
              problem: '"The mechanic checked all internal **compounds** of the engine before starting it."',
              solution: 'Engines are built from **components** (parts), not chemical **compounds**.',
            },
            trapWarning:
              'Slow down on innocent-looking everyday verbs and prepositions (**remind/remember, borrow/lend, beside/between**). They look fine until you test the grammar of the object.',
          },
        ],
        walkthrough: {
          problem: 'Find the contextual error: "The teacher asked each **student** to **borrow** their spare ruler to a **classmate** during the **quiz**."',
          shortcutLabel: 'WHO GIVES / RECEIVES?',
          shortcutText: '**Borrow** = take from someone. **Lend** = give to someone ("to a classmate").',
          steps: [
            {
              title: 'CHECK PREPOSITION "TO"',
              body: 'The direction goes FROM the student TO a classmate.',
            },
            {
              title: 'SWAP CONFUSED PAIR',
              body: 'Replace **borrow** with **lend** ("lend their spare ruler to a classmate").',
            },
          ],
          correctValue: 'borrow',
        },
        quiz: [
          {
            id: 'vq-4-2-easy',
            difficulty: 'easy',
            prompt: 'Which bold word breaks the sentence: "Could you **remember** me to **bring** my **notebook** to **class** tomorrow?"',
            options: ['remember', 'bring', 'notebook', 'class'],
            correctIndex: 0,
            shortcutHint: 'Triggering someone else to recall = remind.',
            explanation: 'Use **remind** when asking someone else to help you remember.',
          },
          {
            id: 'vq-4-2-med',
            difficulty: 'medium',
            prompt: 'Which bold word breaks the sentence: "The **bookstore** sits right **between** the **bakery** on **Main** Street."',
            options: ['bookstore', 'between', 'bakery', 'Main'],
            correctIndex: 1,
            shortcutHint: '"Between" requires TWO landmarks.',
            explanation: 'With only one landmark ("the bakery"), the preposition must be **beside** (next to), not **between**.',
          },
          {
            id: 'vq-4-2-hard',
            difficulty: 'hard',
            prompt: 'Which bold word breaks the sentence: "The **technician** replaced three worn **compounds** inside the **printer** before testing the **ink**."',
            options: ['technician', 'compounds', 'printer', 'ink'],
            correctIndex: 1,
            shortcutHint: 'Lookalike trap: chemical mixtures vs. machine parts.',
            explanation: 'Machines contain **components** (parts), not chemical **compounds**.',
          },
        ],
        relatedTopic: 'contextual_error',
      },
    ],
  },
];
