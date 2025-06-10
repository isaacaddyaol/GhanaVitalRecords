export const GHANA_REGIONS = {
  "Greater Accra": {
    "Accra": ["Accra Metropolitan", "Ga East Municipal", "Ga West Municipal", "Ga Central Municipal"],
    "Tema": ["Tema Metropolitan", "Ashaiman Municipal"],
    "Kasoa": ["Awutu Senya East Municipal"],
  },
  "Ashanti": {
    "Kumasi": ["Kumasi Metropolitan", "Asokore Mampong Municipal", "Oforikrom Municipal"],
    "Obuasi": ["Obuasi Municipal"],
    "Ejisu": ["Ejisu Municipal"],
    "Mampong": ["Mampong Municipal"],
  },
  "Central": {
    "Cape Coast": ["Cape Coast Metropolitan"],
    "Winneba": ["Effutu Municipal"],
    "Kasoa": ["Awutu Senya Municipal"],
    "Swedru": ["Agona West Municipal"],
  },
  "Eastern": {
    "Koforidua": ["New Juaben South Municipal", "New Juaben North Municipal"],
    "Akropong": ["Akuapem North Municipal"],
    "Nsawam": ["Nsawam Adoagyiri Municipal"],
  },
  "Northern": {
    "Tamale": ["Tamale Metropolitan"],
    "Yendi": ["Yendi Municipal"],
    "Savelugu": ["Savelugu Municipal"],
  },
  "Western": {
    "Sekondi-Takoradi": ["Sekondi-Takoradi Metropolitan"],
    "Tarkwa": ["Tarkwa-Nsuaem Municipal"],
    "Axim": ["Nzema East Municipal"],
  },
  "Volta": {
    "Ho": ["Ho Municipal"],
    "Keta": ["Keta Municipal"],
    "Hohoe": ["Hohoe Municipal"],
  },
  "Upper East": {
    "Bolgatanga": ["Bolgatanga Municipal"],
    "Navrongo": ["Kassena-Nankana Municipal"],
    "Bawku": ["Bawku Municipal"],
  },
  "Upper West": {
    "Wa": ["Wa Municipal"],
    "Lawra": ["Lawra Municipal"],
    "Jirapa": ["Jirapa Municipal"],
  },
  "Brong Ahafo": {
    "Sunyani": ["Sunyani Municipal"],
    "Techiman": ["Techiman Municipal"],
    "Berekum": ["Berekum Municipal"],
  },
};

export const PAYMENT_METHODS = [
  {
    id: "mobile_money",
    name: "Mobile Money",
    icon: "mobile-alt",
    description: "Pay with MTN, Vodafone, or AirtelTigo",
  },
  {
    id: "card",
    name: "Credit/Debit Card",
    icon: "credit-card",
    description: "Visa, Mastercard, and other cards",
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    icon: "university",
    description: "Direct bank transfer",
  },
];

export const CERTIFICATE_FEES = {
  birth: {
    baseAmount: 25.00,
    processingFee: 5.00,
    total: 30.00,
  },
  death: {
    baseAmount: 25.00,
    processingFee: 5.00,
    total: 30.00,
  },
};
