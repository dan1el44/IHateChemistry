/* IHateChemistry — категории, периоды, группы и сетка 118 элементов. Атомные массы и русские названия — из dist/atomic_weights.js (CIAAW/IUPAC 2024). */
window.PERIODIC_DATA = {
 "version": 1,
 "title": "Периодическая таблица химических элементов Д. И. Менделеева",
 "source": {
  "categories": {
   "title": "PubChem Periodic Table (NIH, U.S. National Library of Medicine), поле GroupBlock",
   "url": "https://pubchem.ncbi.nlm.nih.gov/periodic-table/",
   "note": "Категории элементов переведены на русский язык; для сверхтяжёлых элементов это принятая в PubChem классификация."
  },
  "weights": {
   "title": "Абриджированные стандартные атомные массы IUPAC (CIAAW, 2024)",
   "url": "https://ciaaw.org/abridged-atomic-weights.htm",
   "note": "Abridged Standard Atomic Weights 2024; Five significant figures; основано на Atomic Weights 2021 с уточнениями 2024 года.",
   "unit": "г/моль"
  }
 },
 "categories": [
  {
   "id": "alkali",
   "label": "Щелочные металлы",
   "short": "ЩМ",
   "count": 6
  },
  {
   "id": "alkaline",
   "label": "Щёлочноземельные металлы",
   "short": "ЩЗ",
   "count": 6
  },
  {
   "id": "transition",
   "label": "Переходные металлы",
   "short": "Пер",
   "count": 38
  },
  {
   "id": "post",
   "label": "Постпереходные металлы",
   "short": "Пост",
   "count": 11
  },
  {
   "id": "metalloid",
   "label": "Металлоиды",
   "short": "Мет",
   "count": 7
  },
  {
   "id": "nonmetal",
   "label": "Неметаллы",
   "short": "Нем",
   "count": 7
  },
  {
   "id": "halogen",
   "label": "Галогены",
   "short": "Гал",
   "count": 6
  },
  {
   "id": "noble",
   "label": "Благородные газы",
   "short": "БГ",
   "count": 7
  },
  {
   "id": "lanthanide",
   "label": "Лантаноиды",
   "short": "Лан",
   "count": 15
  },
  {
   "id": "actinide",
   "label": "Актиноиды",
   "short": "Акт",
   "count": 15
  }
 ],
 "elements": {
  "H": {
   "z": 1,
   "category": "nonmetal",
   "period": 1,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 1,
   "layoutCol": 1
  },
  "He": {
   "z": 2,
   "category": "noble",
   "period": 1,
   "group": 18,
   "block": "s",
   "row": "main",
   "layoutRow": 1,
   "layoutCol": 18
  },
  "Li": {
   "z": 3,
   "category": "alkali",
   "period": 2,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 1
  },
  "Be": {
   "z": 4,
   "category": "alkaline",
   "period": 2,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 2
  },
  "B": {
   "z": 5,
   "category": "metalloid",
   "period": 2,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 13
  },
  "C": {
   "z": 6,
   "category": "nonmetal",
   "period": 2,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 14
  },
  "N": {
   "z": 7,
   "category": "nonmetal",
   "period": 2,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 15
  },
  "O": {
   "z": 8,
   "category": "nonmetal",
   "period": 2,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 16
  },
  "F": {
   "z": 9,
   "category": "halogen",
   "period": 2,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 17
  },
  "Ne": {
   "z": 10,
   "category": "noble",
   "period": 2,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 2,
   "layoutCol": 18
  },
  "Na": {
   "z": 11,
   "category": "alkali",
   "period": 3,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 1
  },
  "Mg": {
   "z": 12,
   "category": "alkaline",
   "period": 3,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 2
  },
  "Al": {
   "z": 13,
   "category": "post",
   "period": 3,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 13
  },
  "Si": {
   "z": 14,
   "category": "metalloid",
   "period": 3,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 14
  },
  "P": {
   "z": 15,
   "category": "nonmetal",
   "period": 3,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 15
  },
  "S": {
   "z": 16,
   "category": "nonmetal",
   "period": 3,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 16
  },
  "Cl": {
   "z": 17,
   "category": "halogen",
   "period": 3,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 17
  },
  "Ar": {
   "z": 18,
   "category": "noble",
   "period": 3,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 3,
   "layoutCol": 18
  },
  "K": {
   "z": 19,
   "category": "alkali",
   "period": 4,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 1
  },
  "Ca": {
   "z": 20,
   "category": "alkaline",
   "period": 4,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 2
  },
  "Sc": {
   "z": 21,
   "category": "transition",
   "period": 4,
   "group": 3,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 3
  },
  "Ti": {
   "z": 22,
   "category": "transition",
   "period": 4,
   "group": 4,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 4
  },
  "V": {
   "z": 23,
   "category": "transition",
   "period": 4,
   "group": 5,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 5
  },
  "Cr": {
   "z": 24,
   "category": "transition",
   "period": 4,
   "group": 6,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 6
  },
  "Mn": {
   "z": 25,
   "category": "transition",
   "period": 4,
   "group": 7,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 7
  },
  "Fe": {
   "z": 26,
   "category": "transition",
   "period": 4,
   "group": 8,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 8
  },
  "Co": {
   "z": 27,
   "category": "transition",
   "period": 4,
   "group": 9,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 9
  },
  "Ni": {
   "z": 28,
   "category": "transition",
   "period": 4,
   "group": 10,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 10
  },
  "Cu": {
   "z": 29,
   "category": "transition",
   "period": 4,
   "group": 11,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 11
  },
  "Zn": {
   "z": 30,
   "category": "transition",
   "period": 4,
   "group": 12,
   "block": "d",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 12
  },
  "Ga": {
   "z": 31,
   "category": "post",
   "period": 4,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 13
  },
  "Ge": {
   "z": 32,
   "category": "metalloid",
   "period": 4,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 14
  },
  "As": {
   "z": 33,
   "category": "metalloid",
   "period": 4,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 15
  },
  "Se": {
   "z": 34,
   "category": "nonmetal",
   "period": 4,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 16
  },
  "Br": {
   "z": 35,
   "category": "halogen",
   "period": 4,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 17
  },
  "Kr": {
   "z": 36,
   "category": "noble",
   "period": 4,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 4,
   "layoutCol": 18
  },
  "Rb": {
   "z": 37,
   "category": "alkali",
   "period": 5,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 1
  },
  "Sr": {
   "z": 38,
   "category": "alkaline",
   "period": 5,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 2
  },
  "Y": {
   "z": 39,
   "category": "transition",
   "period": 5,
   "group": 3,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 3
  },
  "Zr": {
   "z": 40,
   "category": "transition",
   "period": 5,
   "group": 4,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 4
  },
  "Nb": {
   "z": 41,
   "category": "transition",
   "period": 5,
   "group": 5,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 5
  },
  "Mo": {
   "z": 42,
   "category": "transition",
   "period": 5,
   "group": 6,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 6
  },
  "Tc": {
   "z": 43,
   "category": "transition",
   "period": 5,
   "group": 7,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 7
  },
  "Ru": {
   "z": 44,
   "category": "transition",
   "period": 5,
   "group": 8,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 8
  },
  "Rh": {
   "z": 45,
   "category": "transition",
   "period": 5,
   "group": 9,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 9
  },
  "Pd": {
   "z": 46,
   "category": "transition",
   "period": 5,
   "group": 10,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 10
  },
  "Ag": {
   "z": 47,
   "category": "transition",
   "period": 5,
   "group": 11,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 11
  },
  "Cd": {
   "z": 48,
   "category": "transition",
   "period": 5,
   "group": 12,
   "block": "d",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 12
  },
  "In": {
   "z": 49,
   "category": "post",
   "period": 5,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 13
  },
  "Sn": {
   "z": 50,
   "category": "post",
   "period": 5,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 14
  },
  "Sb": {
   "z": 51,
   "category": "metalloid",
   "period": 5,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 15
  },
  "Te": {
   "z": 52,
   "category": "metalloid",
   "period": 5,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 16
  },
  "I": {
   "z": 53,
   "category": "halogen",
   "period": 5,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 17
  },
  "Xe": {
   "z": 54,
   "category": "noble",
   "period": 5,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 5,
   "layoutCol": 18
  },
  "Cs": {
   "z": 55,
   "category": "alkali",
   "period": 6,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 1
  },
  "Ba": {
   "z": 56,
   "category": "alkaline",
   "period": 6,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 2
  },
  "La": {
   "z": 57,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 3
  },
  "Ce": {
   "z": 58,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 4
  },
  "Pr": {
   "z": 59,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 5
  },
  "Nd": {
   "z": 60,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 6
  },
  "Pm": {
   "z": 61,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 7
  },
  "Sm": {
   "z": 62,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 8
  },
  "Eu": {
   "z": 63,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 9
  },
  "Gd": {
   "z": 64,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 10
  },
  "Tb": {
   "z": 65,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 11
  },
  "Dy": {
   "z": 66,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 12
  },
  "Ho": {
   "z": 67,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 13
  },
  "Er": {
   "z": 68,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 14
  },
  "Tm": {
   "z": 69,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 15
  },
  "Yb": {
   "z": 70,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 16
  },
  "Lu": {
   "z": 71,
   "category": "lanthanide",
   "period": 6,
   "group": 3,
   "block": "f",
   "row": "lanthanides",
   "layoutRow": 8,
   "layoutCol": 17
  },
  "Hf": {
   "z": 72,
   "category": "transition",
   "period": 6,
   "group": 4,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 4
  },
  "Ta": {
   "z": 73,
   "category": "transition",
   "period": 6,
   "group": 5,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 5
  },
  "W": {
   "z": 74,
   "category": "transition",
   "period": 6,
   "group": 6,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 6
  },
  "Re": {
   "z": 75,
   "category": "transition",
   "period": 6,
   "group": 7,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 7
  },
  "Os": {
   "z": 76,
   "category": "transition",
   "period": 6,
   "group": 8,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 8
  },
  "Ir": {
   "z": 77,
   "category": "transition",
   "period": 6,
   "group": 9,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 9
  },
  "Pt": {
   "z": 78,
   "category": "transition",
   "period": 6,
   "group": 10,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 10
  },
  "Au": {
   "z": 79,
   "category": "transition",
   "period": 6,
   "group": 11,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 11
  },
  "Hg": {
   "z": 80,
   "category": "transition",
   "period": 6,
   "group": 12,
   "block": "d",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 12
  },
  "Tl": {
   "z": 81,
   "category": "post",
   "period": 6,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 13
  },
  "Pb": {
   "z": 82,
   "category": "post",
   "period": 6,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 14
  },
  "Bi": {
   "z": 83,
   "category": "post",
   "period": 6,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 15
  },
  "Po": {
   "z": 84,
   "category": "metalloid",
   "period": 6,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 16
  },
  "At": {
   "z": 85,
   "category": "halogen",
   "period": 6,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 17
  },
  "Rn": {
   "z": 86,
   "category": "noble",
   "period": 6,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 6,
   "layoutCol": 18
  },
  "Fr": {
   "z": 87,
   "category": "alkali",
   "period": 7,
   "group": 1,
   "block": "s",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 1
  },
  "Ra": {
   "z": 88,
   "category": "alkaline",
   "period": 7,
   "group": 2,
   "block": "s",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 2
  },
  "Ac": {
   "z": 89,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 3
  },
  "Th": {
   "z": 90,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 4
  },
  "Pa": {
   "z": 91,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 5
  },
  "U": {
   "z": 92,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 6
  },
  "Np": {
   "z": 93,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 7
  },
  "Pu": {
   "z": 94,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 8
  },
  "Am": {
   "z": 95,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 9
  },
  "Cm": {
   "z": 96,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 10
  },
  "Bk": {
   "z": 97,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 11
  },
  "Cf": {
   "z": 98,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 12
  },
  "Es": {
   "z": 99,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 13
  },
  "Fm": {
   "z": 100,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 14
  },
  "Md": {
   "z": 101,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 15
  },
  "No": {
   "z": 102,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 16
  },
  "Lr": {
   "z": 103,
   "category": "actinide",
   "period": 7,
   "group": 3,
   "block": "f",
   "row": "actinides",
   "layoutRow": 9,
   "layoutCol": 17
  },
  "Rf": {
   "z": 104,
   "category": "transition",
   "period": 7,
   "group": 4,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 4
  },
  "Db": {
   "z": 105,
   "category": "transition",
   "period": 7,
   "group": 5,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 5
  },
  "Sg": {
   "z": 106,
   "category": "transition",
   "period": 7,
   "group": 6,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 6
  },
  "Bh": {
   "z": 107,
   "category": "transition",
   "period": 7,
   "group": 7,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 7
  },
  "Hs": {
   "z": 108,
   "category": "transition",
   "period": 7,
   "group": 8,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 8
  },
  "Mt": {
   "z": 109,
   "category": "transition",
   "period": 7,
   "group": 9,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 9
  },
  "Ds": {
   "z": 110,
   "category": "transition",
   "period": 7,
   "group": 10,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 10
  },
  "Rg": {
   "z": 111,
   "category": "transition",
   "period": 7,
   "group": 11,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 11
  },
  "Cn": {
   "z": 112,
   "category": "transition",
   "period": 7,
   "group": 12,
   "block": "d",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 12
  },
  "Nh": {
   "z": 113,
   "category": "post",
   "period": 7,
   "group": 13,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 13
  },
  "Fl": {
   "z": 114,
   "category": "post",
   "period": 7,
   "group": 14,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 14
  },
  "Mc": {
   "z": 115,
   "category": "post",
   "period": 7,
   "group": 15,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 15
  },
  "Lv": {
   "z": 116,
   "category": "post",
   "period": 7,
   "group": 16,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 16
  },
  "Ts": {
   "z": 117,
   "category": "halogen",
   "period": 7,
   "group": 17,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 17
  },
  "Og": {
   "z": 118,
   "category": "noble",
   "period": 7,
   "group": 18,
   "block": "p",
   "row": "main",
   "layoutRow": 7,
   "layoutCol": 18
  }
 }
};
