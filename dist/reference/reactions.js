/* Справочник IHateChemistry — химические реакции. Источник: study_pack.js (обзоры тем). */
window.CHEM_REACTIONS = [
  {
    "id": "r-colloid-agi-sol",
    "title": "Получение золя иодида серебра",
    "type": "ионообменная реакция; образование золя",
    "reactants": [
      {
        "coef": 1,
        "formula": "AgNO3",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "KI",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "AgI",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 1,
        "formula": "KNO3",
        "charge": 0
      }
    ],
    "conditions": "водный раствор; KI в избытке — тогда частица золя заряжена отрицательно",
    "reversible": false,
    "note": "Используется для объяснения строения мицеллы AgI: ядро адсорбирует избыточные иодид-ионы.",
    "topic": "Коллоидная химия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Коллоидная химия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{AgNO_3 + KI \\to AgI\\downarrow + KNO_3}"
      }
    ]
  },
  {
    "id": "r-structure-ammonia-proton",
    "title": "Присоединение протона к аммиаку",
    "type": "донорно-акцепторное взаимодействие",
    "reactants": [
      {
        "coef": 1,
        "formula": "NH3",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H",
        "charge": 1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "NH4",
        "charge": 1
      }
    ],
    "conditions": "донор — азот NH3 (неподелённая пара), акцептор — протон H⁺ (свободная орбиталь); новые электронные пары не создаются",
    "reversible": false,
    "note": "В ионе аммония все четыре связи N–H равноценны, хотя одна из них образована по донорно-акцепторному механизму.",
    "topic": "Строение вещества и химическая связь",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Строение вещества и химическая связь",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NH_3 + H^+ \\rightarrow NH_4^+}"
      }
    ]
  },
  {
    "id": "r-structure-ammonia-hcl",
    "title": "Взаимодействие аммиака с хлороводородом",
    "type": "донорно-акцепторное взаимодействие в растворе",
    "reactants": [
      {
        "coef": 1,
        "formula": "NH3",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "HCl",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "NH4Cl",
        "charge": 0
      }
    ],
    "conditions": "в растворе (пример из источника)",
    "reversible": false,
    "note": "",
    "topic": "Строение вещества и химическая связь",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Строение вещества и химическая связь",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NH_3 + HCl \\rightarrow NH_4Cl}"
      }
    ]
  },
  {
    "id": "r-equilibrium-ammonia-synthesis",
    "title": "Синтез аммиака",
    "type": "гомогенная газовая обратимая реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "N2",
        "charge": 0
      },
      {
        "coef": 3,
        "formula": "H2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "NH3",
        "charge": 0
      }
    ],
    "conditions": "ΔH° < 0; нагревание уменьшает выход NH3, повышение давления увеличивает (слева 4 моль газов, справа 2 моль)",
    "reversible": true,
    "note": "Δn = 2 − 1 − 3 = −2; Kp = p²(NH3) / (p(N2)·p³(H2)).",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{N_2 + 3H_2 \\rightleftarrows 2NH_3}"
      }
    ]
  },
  {
    "id": "r-equilibrium-caco3",
    "title": "Разложение карбоната кальция",
    "type": "гетерогенная обратимая реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "CaCO3",
        "charge": 0,
        "phase": "s"
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "CaO",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 1,
        "formula": "CO2",
        "charge": 0,
        "phase": "g"
      }
    ],
    "conditions": "эндотермична (ΔH > 0) и идёт с ростом энтропии (ΔS > 0); становится самопроизвольной при нагревании выше температуры равновесия; повышение давления смещает равновесие влево",
    "reversible": true,
    "note": "Kp = p(CO2), так как активности CaCO3 и CaO постоянны; Δn = 1.",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{CaCO_3(\\text{тв}) \\rightleftarrows CaO(\\text{тв}) + CO_2(\\text{г})}"
      }
    ]
  },
  {
    "id": "r-equilibrium-fe3o4-h2",
    "title": "Восстановление Fe3O4 водородом",
    "type": "гетерогенная обратимая реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "Fe3O4",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 4,
        "formula": "H2",
        "charge": 0,
        "phase": "g"
      }
    ],
    "products": [
      {
        "coef": 3,
        "formula": "Fe",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 4,
        "formula": "H2O",
        "charge": 0,
        "phase": "g"
      }
    ],
    "conditions": "Δn = 4 − 4 = 0; Kp = p⁴(H2O) / p⁴(H2); твёрдые фазы в выражение Kp не входят",
    "reversible": true,
    "note": "",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe_3O_4(\\text{тв}) + 4H_2(\\text{г}) \\rightleftarrows 3Fe(\\text{тв}) + 4H_2O(\\text{г})}"
      }
    ]
  },
  {
    "id": "r-equilibrium-h2-i2",
    "title": "Синтез иодида водорода",
    "type": "гомогенная газовая обратимая реакция; пример второго порядка",
    "reactants": [
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "I2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "HI",
        "charge": 0
      }
    ],
    "conditions": "Δn = 0, поэтому давление не влияет на равновесие; в кинетике та же реакция используется как пример бимолекулярной стадии и реакции второго порядка",
    "reversible": true,
    "note": "В кинетике записывается со стрелкой → как элементарная стадия; равновесное описание — со знаком ⇌.",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{H_2 + I_2 \\rightleftarrows 2HI}"
      }
    ]
  },
  {
    "id": "r-equilibrium-so2",
    "title": "Окисление сернистого газа",
    "type": "гомогенная газовая обратимая экзотермическая реакция",
    "reactants": [
      {
        "coef": 2,
        "formula": "SO2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "SO3",
        "charge": 0
      }
    ],
    "conditions": "ΔH° < 0, Δn = −1; выгодны избыток O2, повышенное давление и умеренная температура (с учётом кинетики)",
    "reversible": true,
    "note": "Нагревание смещает равновесие влево, повышение давления — вправо.",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2SO_2 + O_2 \\rightleftarrows 2SO_3}"
      }
    ]
  },
  {
    "id": "r-equilibrium-n2o4",
    "title": "Диссоциация тетраоксида диазота",
    "type": "гомогенная газовая обратимая эндотермическая реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "N2O4",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "NO2",
        "charge": 0
      }
    ],
    "conditions": "ΔH° > 0, Δn = +1; нагревание и понижение давления усиливают диссоциацию, смесь темнеет",
    "reversible": true,
    "note": "",
    "topic": "Химическое равновесие",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическое равновесие",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{N_2O_4 \\rightleftarrows 2NO_2}"
      }
    ]
  },
  {
    "id": "r-equilibrium-fecl3-kcns",
    "title": "Реакция хлорида железа(III) с роданидом калия",
    "type": "гомогенная обратимая реакция в растворе",
    "reactants": [
      {
        "coef": 1,
        "formula": "FeCl3",
        "charge": 0
      },
      {
        "coef": 3,
        "formula": "KCNS",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe(CNS)3",
        "charge": 0
      },
      {
        "coef": 3,
        "formula": "KCl",
        "charge": 0
      }
    ],
    "conditions": "в растворе; Fe(CNS)3 имеет красную окраску, по изменению окраски следят за равновесием",
    "reversible": true,
    "note": "Пример из раздела кинетики для демонстрации влияния концентрации на смещение равновесия.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{FeCl_3 + 3KCNS \\rightleftarrows Fe(CNS)_3 + 3KCl}"
      }
    ]
  },
  {
    "id": "r-kinetics-i2-dissociation",
    "title": "Термическая диссоциация иода",
    "type": "одномолекулярная элементарная реакция (термолиз)",
    "reactants": [
      {
        "coef": 1,
        "formula": "I2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "I",
        "charge": 0
      }
    ],
    "conditions": "термолиз",
    "reversible": false,
    "note": "Пример одномолекулярной реакции.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{I_2 \\rightarrow 2I}"
      }
    ]
  },
  {
    "id": "r-kinetics-no2-co",
    "title": "Реакция диоксида азота с оксидом углерода(II)",
    "type": "двухмолекулярная элементарная реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "NO2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "CO",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "NO",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "CO2",
        "charge": 0
      }
    ],
    "conditions": "не указаны (пример бимолекулярного акта)",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NO_2 + CO \\rightarrow NO + CO_2}"
      }
    ]
  },
  {
    "id": "r-kinetics-h2-cl2",
    "title": "Взаимодействие водорода с хлором",
    "type": "цепная реакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Cl2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "HCl",
        "charge": 0
      }
    ],
    "conditions": "не указаны; не является примером одного элементарного бимолекулярного акта",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{H_2 + Cl_2 \\rightarrow 2HCl}"
      }
    ]
  },
  {
    "id": "r-kinetics-h2-2no",
    "title": "Реакция водорода с оксидом азота(II)",
    "type": "сложная реакция с опытным третьим порядком",
    "reactants": [
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "NO",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "N2O",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "conditions": "механизм стадийный: быстрый 2NO ⇌ N2O2, медленный N2O2 + H2 → N2O + H2O",
    "reversible": false,
    "note": "Суммарная реакция имеет опытный третий порядок, но не является элементарным трёхчастичным столкновением.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{H_2 + 2NO \\rightarrow N_2O + H_2O}"
      }
    ]
  },
  {
    "id": "r-kinetics-2no-o2",
    "title": "Окисление оксида азота(II) кислородом",
    "type": "сложная реакция с опытным третьим порядком",
    "reactants": [
      {
        "coef": 2,
        "formula": "NO",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "NO2",
        "charge": 0
      }
    ],
    "conditions": "механизм стадийный (по источнику); пример реакции с опытным третьим порядком",
    "reversible": false,
    "note": "Не является элементарным трёхчастичным столкновением, несмотря на третий порядок.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2NO + O_2 \\rightarrow 2NO_2}"
      }
    ]
  },
  {
    "id": "r-kinetics-2no2-decomp",
    "title": "Разложение диоксида азота",
    "type": "реакция второго порядка",
    "reactants": [
      {
        "coef": 2,
        "formula": "NO2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "NO",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0
      }
    ],
    "conditions": "типичная реакция второго порядка (по источнику)",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2NO_2 \\rightarrow 2NO + O_2}"
      }
    ]
  },
  {
    "id": "r-kinetics-2no-cl2",
    "title": "Реакция оксида азота(II) с хлором",
    "type": "реакция третьего порядка",
    "reactants": [
      {
        "coef": 2,
        "formula": "NO",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Cl2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "NOCl",
        "charge": 0
      }
    ],
    "conditions": "пример реакции третьего порядка (по источнику)",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2NO + Cl_2 \\rightarrow 2NOCl}"
      }
    ]
  },
  {
    "id": "r-kinetics-kclo3-kcl",
    "title": "Разложение хлората калия до хлорида и кислорода",
    "type": "параллельное разложение KClO3",
    "reactants": [
      {
        "coef": 2,
        "formula": "KClO3",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "KCl",
        "charge": 0
      },
      {
        "coef": 3,
        "formula": "O2",
        "charge": 0
      }
    ],
    "conditions": "зависит от условий: один из двух параллельных маршрутов разложения хлората калия",
    "reversible": false,
    "note": "Второй параллельный маршрут даёт перхлорат калия. Используется как пример параллельных реакций.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2KClO_3 \\rightarrow 2KCl + 3O_2}"
      }
    ]
  },
  {
    "id": "r-kinetics-kclo3-perchlorate",
    "title": "Разложение хлората калия до перхлората",
    "type": "параллельное разложение KClO3",
    "reactants": [
      {
        "coef": 4,
        "formula": "KClO3",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 3,
        "formula": "KClO4",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "KCl",
        "charge": 0
      }
    ],
    "conditions": "зависит от условий: параллельный маршрут разложения хлората калия",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{4KClO_3 \\rightarrow 3KClO_4 + KCl}"
      }
    ]
  },
  {
    "id": "r-kinetics-bacl2-na2so4",
    "title": "Взаимодействие хлорида бария с сульфатом натрия",
    "type": "ионообменная реакция в растворе",
    "reactants": [
      {
        "coef": 1,
        "formula": "BaCl2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Na2SO4",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "BaSO4",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 2,
        "formula": "NaCl",
        "charge": 0
      }
    ],
    "conditions": "необратима при удалении продукта (BaSO4↓)",
    "reversible": false,
    "note": "Пример практически необратимой реакции: один из продуктов уходит из сферы реакции.",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{BaCl_2 + Na_2SO_4 \\rightarrow BaSO_4\\downarrow + 2NaCl}"
      }
    ]
  },
  {
    "id": "r-kinetics-c-o2",
    "title": "Горение углерода",
    "type": "гетерогенный процесс; горение",
    "reactants": [
      {
        "coef": 1,
        "formula": "C",
        "charge": 0,
        "phase": "s"
      },
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "CO2",
        "charge": 0
      }
    ],
    "conditions": "горение; гетерогенная реакция на поверхности раздела фаз",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{C_{(т)} + O_2 \\rightarrow CO_2}"
      }
    ]
  },
  {
    "id": "r-kinetics-fe-h2o",
    "title": "Окисление железа водяным паром",
    "type": "гетерогенное окисление металла",
    "reactants": [
      {
        "coef": 3,
        "formula": "Fe",
        "charge": 0
      },
      {
        "coef": 4,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe3O4",
        "charge": 0
      },
      {
        "coef": 4,
        "formula": "H2",
        "charge": 0
      }
    ],
    "conditions": "окисление металла на поверхности раздела фаз (гетерогенный процесс)",
    "reversible": false,
    "note": "",
    "topic": "Химическая кинетика",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Химическая кинетика",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{3Fe + 4H_2O \\rightarrow Fe_3O_4 + 4H_2}"
      }
    ]
  },
  {
    "id": "r-solutions-hcl-dissociation",
    "title": "Диссоциация хлороводородной кислоты",
    "type": "электролитическая диссоциация сильного электролита",
    "reactants": [
      {
        "coef": 1,
        "formula": "HCl",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "H",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "Cl",
        "charge": -1
      }
    ],
    "conditions": "водный раствор; сильный электролит диссоциирует практически полностью",
    "reversible": false,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{HCl \\rightarrow H^+ + Cl^-}"
      }
    ]
  },
  {
    "id": "r-solutions-naoh-dissociation",
    "title": "Диссоциация гидроксида натрия",
    "type": "электролитическая диссоциация сильного электролита",
    "reactants": [
      {
        "coef": 1,
        "formula": "NaOH",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Na",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "OH",
        "charge": -1
      }
    ],
    "conditions": "водный раствор; сильный электролит диссоциирует практически полностью",
    "reversible": false,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NaOH \\rightarrow Na^+ + OH^-}"
      }
    ]
  },
  {
    "id": "r-solutions-kno3-dissociation",
    "title": "Диссоциация нитрата калия",
    "type": "электролитическая диссоциация сильного электролита",
    "reactants": [
      {
        "coef": 1,
        "formula": "KNO3",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "K",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "NO3",
        "charge": -1
      }
    ],
    "conditions": "водный раствор; сильный электролит диссоциирует практически полностью",
    "reversible": false,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{KNO_3 \\rightarrow K^+ + NO_3^-}"
      }
    ]
  },
  {
    "id": "r-solutions-water-autoprotolysis",
    "title": "Автоионизация воды",
    "type": "обратимая диссоциация воды",
    "reactants": [
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "H3O",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "OH",
        "charge": -1
      }
    ],
    "conditions": "водный раствор; при 25 °C Kв = [H⁺][OH⁻] = 10⁻¹⁴",
    "reversible": true,
    "note": "В разбавленных растворах активность воды a(H2O) ≈ 1; Kв — ионное произведение воды.",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2H_2O \\rightleftarrows H_3O^+ + OH^-}"
      }
    ]
  },
  {
    "id": "r-solutions-acetate-hydrolysis",
    "title": "Гидролиз ацетат-иона",
    "type": "гидролиз по аниону (обратимый)",
    "reactants": [
      {
        "coef": 1,
        "formula": "CH3COO",
        "charge": -1
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "CH3COOH",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "OH",
        "charge": -1
      }
    ],
    "conditions": "водный раствор соли слабой кислоты и сильного основания; среда щелочная",
    "reversible": true,
    "note": "Ион Na⁺ в гидролизе не участвует и в краткое ионное уравнение не входит.",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{CH_3COO^- + H_2O \\rightleftarrows CH_3COOH + OH^-}"
      }
    ]
  },
  {
    "id": "r-solutions-ammonium-hydrolysis",
    "title": "Гидролиз иона аммония",
    "type": "гидролиз по катиону (обратимый)",
    "reactants": [
      {
        "coef": 1,
        "formula": "NH4",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "NH3·H2O",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H",
        "charge": 1
      }
    ],
    "conditions": "водный раствор соли сильной кислоты и слабого основания; среда кислая",
    "reversible": true,
    "note": "Ион Cl⁻ в гидролизе не участвует. В источнике гидрат аммиака записан как NH3·H2O.",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NH_4^+ + H_2O \\rightleftarrows NH_3\\cdot H_2O + H^+}"
      }
    ]
  },
  {
    "id": "r-solutions-ammonium-acetate-hydrolysis",
    "title": "Гидролиз ацетата аммония",
    "type": "гидролиз по катиону и аниону (обратимый)",
    "reactants": [
      {
        "coef": 1,
        "formula": "CH3COONH4",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "CH3COOH",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "NH3·H2O",
        "charge": 0
      }
    ],
    "conditions": "водный раствор; CH3COONH4 практически нейтрален (Kа ≈ Kб)",
    "reversible": true,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{CH_3COONH_4 + H_2O \\rightleftarrows CH_3COOH + NH_3\\cdot H_2O}"
      }
    ]
  },
  {
    "id": "r-solutions-ammonium-sulfide-first",
    "title": "Первая ступень гидролиза сульфида аммония",
    "type": "ступенчатый гидролиз (обратимый)",
    "reactants": [
      {
        "coef": 1,
        "formula": "(NH4)2S",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "NH4HS",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "NH3·H2O",
        "charge": 0
      }
    ],
    "conditions": "водный раствор; гидролиз идёт ступенчато, среда щелочная",
    "reversible": true,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{(NH_4)_2S + H_2O \\rightleftarrows NH_4HS + NH_3\\cdot H_2O}"
      }
    ]
  },
  {
    "id": "r-solutions-ammonium-sulfide-second",
    "title": "Вторая ступень гидролиза сульфида аммония",
    "type": "ступенчатый гидролиз (обратимый)",
    "reactants": [
      {
        "coef": 1,
        "formula": "NH4HS",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "H2S",
        "charge": 0,
        "phase": "g"
      },
      {
        "coef": 1,
        "formula": "NH3·H2O",
        "charge": 0
      }
    ],
    "conditions": "водный раствор; H2S выделяется (↑), гидролиз идёт глубоко",
    "reversible": true,
    "note": "",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{NH_4HS + H_2O \\rightleftarrows H_2S\\uparrow + NH_3\\cdot H_2O}"
      }
    ]
  },
  {
    "id": "r-solutions-zinc-hydroxide-basic",
    "title": "Диссоциация Zn(OH)2 по основному типу",
    "type": "амфотерный электролит; основный тип диссоциации",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn(OH)2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 2
      },
      {
        "coef": 2,
        "formula": "OH",
        "charge": -1
      }
    ],
    "conditions": "в кислой среде",
    "reversible": true,
    "note": "Zn(OH)2 — амфотерный электролит: в кислой среде проявляет основные свойства.",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn(OH)_2 \\rightleftarrows Zn^{2+} + 2OH^-}"
      }
    ]
  },
  {
    "id": "r-solutions-zinc-hydroxide-acidic",
    "title": "Диссоциация H2ZnO2 по кислотному типу",
    "type": "амфотерный электролит; кислотный тип диссоциации",
    "reactants": [
      {
        "coef": 1,
        "formula": "H2ZnO2",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "H",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "ZnO2",
        "charge": -2
      }
    ],
    "conditions": "в щелочной среде",
    "reversible": true,
    "note": "В щелочной среде Zn(OH)2 проявляет кислотные свойства (форма H2ZnO2 в источнике).",
    "topic": "Растворы",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Растворы",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{H_2ZnO_2 \\rightleftarrows 2H^+ + ZnO_2^{2-}}"
      }
    ]
  },
  {
    "id": "r-electrochem-daniel-overall-ionic",
    "title": "Токообразующая реакция элемента Даниэля–Якоби (ионная запись)",
    "type": "окислительно-восстановительная реакция гальванического элемента",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 2
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 2
      }
    ],
    "conditions": "гальванический элемент Даниэля–Якоби; стандартные концентрации для E° = 1,103 В",
    "reversible": false,
    "note": "Цинк — анод (−), медь — катод (+); E° = 0,34 − (−0,763) = 1,103 В.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn + Cu^{2+} \\rightarrow Cu + Zn^{2+}}"
      }
    ]
  },
  {
    "id": "r-electrochem-daniel-overall-molecular",
    "title": "Токообразующая реакция элемента Даниэля–Якоби (молекулярная запись)",
    "type": "окислительно-восстановительная реакция гальванического элемента",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "CuSO4",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "ZnSO4",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 0
      }
    ],
    "conditions": "гальванический элемент Даниэля–Якоби; водные растворы ZnSO4 и CuSO4",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn + CuSO_4 \\rightarrow ZnSO_4 + Cu}"
      }
    ]
  },
  {
    "id": "r-electrochem-zn-oxidation",
    "title": "Окисление цинка на аноде",
    "type": "окисление (анодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 2
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "цинковый анод гальванического элемента Даниэля–Якоби (в источнике: Zn → Zn²⁺ + 2e⁻)",
    "reversible": false,
    "note": "e⁻ — электрон; в электронном балансе участвует заряд.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn \\rightarrow Zn^{2+} + 2\\bar{e}}"
      }
    ]
  },
  {
    "id": "r-electrochem-cu-reduction",
    "title": "Восстановление ионов меди на катоде",
    "type": "восстановление (катодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 2
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 0
      }
    ],
    "conditions": "медный катод гальванического элемента Даниэля–Якоби",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Cu^{2+} + 2\\bar{e} \\rightarrow Cu}"
      }
    ]
  },
  {
    "id": "r-electrochem-h-reduction",
    "title": "Восстановление ионов водорода",
    "type": "восстановление (катодный процесс)",
    "reactants": [
      {
        "coef": 2,
        "formula": "H",
        "charge": 1
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0
      }
    ],
    "conditions": "катодный процесс; пример водородной деполяризации",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2H^+ + 2\\bar{e} \\rightarrow H_2}"
      }
    ]
  },
  {
    "id": "r-electrochem-cl-oxidation",
    "title": "Окисление хлорид-ионов на аноде",
    "type": "окисление (анодный процесс)",
    "reactants": [
      {
        "coef": 2,
        "formula": "Cl",
        "charge": -1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Cl2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "анодный процесс электролиза хлоридов (в источнике: 2Cl⁻ − 2e⁻ → Cl₂)",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2Cl^- - 2\\bar{e} \\rightarrow Cl_2}"
      }
    ]
  },
  {
    "id": "r-electrochem-cu-oxidation",
    "title": "Окисление меди на растворимом аноде",
    "type": "окисление (анодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Cu",
        "charge": 2
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "растворимый медный анод при электролизе CuCl2 (в источнике: Cu − 2e⁻ → Cu²⁺)",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Cu - 2\\bar{e} \\rightarrow Cu^{2+}}"
      }
    ]
  },
  {
    "id": "r-electrochem-fe2-oxidation",
    "title": "Окисление Fe²⁺ до Fe³⁺",
    "type": "окисление (анодный процесс); электродная полуреакция",
    "reactants": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 2
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 3
      },
      {
        "coef": 1,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "окислительно-восстановительный электрод Fe³⁺/Fe²⁺ (в источнике: Fe²⁺ − e⁻ ⇌ Fe³⁺)",
    "reversible": true,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe^{2+} - \\bar{e} \\rightleftarrows Fe^{3+}}"
      }
    ]
  },
  {
    "id": "r-electrochem-fe3-reduction",
    "title": "Восстановление Fe³⁺ до Fe²⁺",
    "type": "восстановление (катодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 3
      },
      {
        "coef": 1,
        "formula": "e",
        "charge": -1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 2
      }
    ],
    "conditions": "катодный процесс (пример из электролиза)",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe^{3+} + \\bar{e} \\rightarrow Fe^{2+}}"
      }
    ]
  },
  {
    "id": "r-electrochem-water-reduction",
    "title": "Восстановление воды на катоде",
    "type": "восстановление воды (катодный процесс)",
    "reactants": [
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0,
        "phase": "g"
      },
      {
        "coef": 2,
        "formula": "OH",
        "charge": -1
      }
    ],
    "conditions": "катод в водном растворе K2SO4 с угольными электродами",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "2H_2O + 2\\bar{e} \\rightarrow H_2\\uparrow + 2OH^-"
      }
    ]
  },
  {
    "id": "r-electrochem-water-oxidation",
    "title": "Окисление воды на аноде",
    "type": "окисление воды (анодный процесс)",
    "reactants": [
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0,
        "phase": "g"
      },
      {
        "coef": 4,
        "formula": "H",
        "charge": 1
      },
      {
        "coef": 4,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "анод, водный раствор K2SO4, угольные электроды; в источнике записано H2O − 2e⁻ → ½O2↑ + 2H⁺",
    "reversible": false,
    "note": "Уравнение умножено на 2 для целых коэффициентов.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "H_2O - 2\\bar{e} \\rightarrow \\frac{1}{2}O_2\\uparrow + 2H^+"
      }
    ]
  },
  {
    "id": "r-electrochem-mno2-cathode",
    "title": "Восстановление MnO2 в марганцево-цинковом элементе",
    "type": "восстановление (катодный процесс)",
    "reactants": [
      {
        "coef": 2,
        "formula": "MnO2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      },
      {
        "coef": 2,
        "formula": "H",
        "charge": 1
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "MnOOH",
        "charge": 0
      }
    ],
    "conditions": "катодный процесс марганцево-цинкового элемента (в источнике — с участием H⁺)",
    "reversible": false,
    "note": "MnOOH — оксигидроксид марганца(III).",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2MnO_2 + 2\\bar{e} + 2H^+ \\rightarrow 2MnOOH}"
      }
    ]
  },
  {
    "id": "r-electrochem-zinc-manganese-overall",
    "title": "Суммарная реакция марганцево-цинкового элемента",
    "type": "окислительно-восстановительная реакция химического источника тока",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "MnO2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Zn(OH)2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "MnOOH",
        "charge": 0
      }
    ],
    "conditions": "первичный элемент Zn | NH4Cl | MnO2; электролит — 20 %-й раствор NH4Cl; ЭДС 1,48–1,8 В",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn + 2MnO_2 + 2H_2O \\rightarrow Zn(OH)_2 + 2MnOOH}"
      }
    ]
  },
  {
    "id": "r-electrochem-zinc-ammonia-complex",
    "title": "Вторичная реакция в марганцево-цинковом элементе",
    "type": "реакция комплексообразования",
    "reactants": [
      {
        "coef": 1,
        "formula": "Zn(OH)2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "NH4Cl",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "[Zn(NH3)2]Cl2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "conditions": "вторичная реакция в марганцево-цинковом элементе; электролит NH4Cl",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Zn(OH)_2 + 2NH_4Cl = [Zn(NH_3)_2]Cl_2 + 2H_2O}"
      }
    ]
  },
  {
    "id": "r-electrochem-lead-sulfation",
    "title": "Сульфатация оксида свинца",
    "type": "образование сульфата свинца на пластинах",
    "reactants": [
      {
        "coef": 1,
        "formula": "H2SO4",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "PbO",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "PbSO4",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "conditions": "паста из PbO и воды в 25–30 %-м растворе H2SO4; формирование пластин свинцового аккумулятора",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{H_2SO_4 + PbO = PbSO_4 + H_2O}"
      }
    ]
  },
  {
    "id": "r-electrochem-lead-charge",
    "title": "Зарядка свинцового аккумулятора",
    "type": "электролиз; обратимая реакция аккумулятора",
    "reactants": [
      {
        "coef": 2,
        "formula": "PbSO4",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "PbO2",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "Pb",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2SO4",
        "charge": 0
      }
    ],
    "conditions": "зарядка от внешнего источника тока; PbO2 образуется на аноде (+), губчатый Pb — на катоде (−), кислота образуется. Обратный процесс — разрядка",
    "reversible": true,
    "note": "В источнике процесс записан со стрелкой →; в аккумуляторе он обратим, поэтому здесь отмечен как обратимый.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2PbSO_4 + 2H_2O \\rightarrow PbO_2 + Pb + 2H_2SO_4}"
      }
    ]
  },
  {
    "id": "r-electrochem-lead-discharge",
    "title": "Разрядка свинцового аккумулятора",
    "type": "гальванический элемент; обратимая реакция аккумулятора",
    "reactants": [
      {
        "coef": 1,
        "formula": "Pb",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "PbO2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2SO4",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "PbSO4",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "conditions": "разрядка свинцового аккумулятора; H2SO4 расходуется, ЭДС снижается с 2 до 1,85 В. Зарядка — обратный процесс",
    "reversible": true,
    "note": "В источнике процесс записан со стрелкой →; в аккумуляторе он обратим.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Pb + PbO_2 + 2H_2SO_4 \\rightarrow 2PbSO_4 + 2H_2O}"
      }
    ]
  },
  {
    "id": "r-electrochem-lead-anode-discharge",
    "title": "Окисление свинца на аноде при разрядке",
    "type": "окисление (анодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Pb",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "SO4",
        "charge": -2
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "PbSO4",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "свинцовый анод (−) при разрядке аккумулятора (в источнике: Pb − 2e⁻ + SO4²⁻ → PbSO4)",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Pb - 2\\bar{e} + SO_4^{2-} \\rightarrow PbSO_4}"
      }
    ]
  },
  {
    "id": "r-electrochem-lead-cathode-discharge",
    "title": "Восстановление PbO2 на катоде при разрядке",
    "type": "восстановление (катодный процесс)",
    "reactants": [
      {
        "coef": 1,
        "formula": "PbO2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      },
      {
        "coef": 4,
        "formula": "H",
        "charge": 1
      },
      {
        "coef": 1,
        "formula": "SO4",
        "charge": -2
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "PbSO4",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "conditions": "катод (+) при разрядке свинцового аккумулятора",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{PbO_2 + 2\\bar{e} + 4H^+ + SO_4^{2-} \\rightarrow PbSO_4 + 2H_2O}"
      }
    ]
  },
  {
    "id": "r-electrochem-fe-oxidation",
    "title": "Окисление железа на аноде",
    "type": "окисление (анодный процесс электрохимической коррозии)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 2
      },
      {
        "coef": 2,
        "formula": "e",
        "charge": -1
      }
    ],
    "conditions": "техническое железо в кислоте или при кислородной деполяризации: участки Fe — аноды (−) (в источнике: Fe − 2e⁻ → Fe²⁺)",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe - 2\\bar{e} \\rightarrow Fe^{2+}}"
      }
    ]
  },
  {
    "id": "r-electrochem-fe-hydrogen-corrosion",
    "title": "Коррозия железа с водородной деполяризацией",
    "type": "электрохимическая коррозия (суммарно)",
    "reactants": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H",
        "charge": 1
      }
    ],
    "products": [
      {
        "coef": 1,
        "formula": "Fe",
        "charge": 2
      },
      {
        "coef": 1,
        "formula": "H2",
        "charge": 0
      }
    ],
    "conditions": "техническое железо в кислой среде (H2SO4); окислитель — H⁺; суммарное уравнение реакций на микрогальваническом элементе Fe–C",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe + 2H^+ \\rightarrow Fe^{2+} + H_2}"
      }
    ]
  },
  {
    "id": "r-electrochem-fe-oxygen-corrosion",
    "title": "Коррозия железа с кислородной деполяризацией",
    "type": "электрохимическая коррозия (суммарно)",
    "reactants": [
      {
        "coef": 2,
        "formula": "Fe",
        "charge": 0
      },
      {
        "coef": 1,
        "formula": "O2",
        "charge": 0
      },
      {
        "coef": 2,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "Fe(OH)2",
        "charge": 0
      }
    ],
    "conditions": "техническое железо в нейтральной среде (H2O, NaCl, O2); окислитель — растворённый кислород; уравнение удвоено для целых коэффициентов",
    "reversible": false,
    "note": "В источнике записано с коэффициентом 1/2 перед O2; здесь уравнение умножено на 2.",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{Fe + \\frac{1}{2}O_2 + H_2O \\rightarrow Fe(OH)_2}"
      }
    ]
  },
  {
    "id": "r-electrochem-al-water",
    "title": "Коррозия алюминия в воде",
    "type": "окислительно-восстановительная реакция; коррозия",
    "reactants": [
      {
        "coef": 2,
        "formula": "Al",
        "charge": 0
      },
      {
        "coef": 6,
        "formula": "H2O",
        "charge": 0
      }
    ],
    "products": [
      {
        "coef": 2,
        "formula": "Al(OH)3",
        "charge": 0
      },
      {
        "coef": 3,
        "formula": "H2",
        "charge": 0
      }
    ],
    "conditions": "в нейтральном растворе Al(OH)3 малорастворим и реакция идёт медленно; в кислоте и щёлочи плёнка хорошо растворима, что ускоряет коррозию",
    "reversible": false,
    "note": "",
    "topic": "Электрохимия",
    "source": [
      {
        "file": "study_pack.js",
        "topic": "Электрохимия",
        "locator": "topic_summaries.overview",
        "excerpt": "\\mathrm{2Al + 6H_2O = 2Al(OH)_3 + 3H_2}"
      }
    ]
  }
];
