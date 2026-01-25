import React, { createContext, useContext, useState, useEffect } from "react";
import { Language } from "@shared/schema";

type LanguageType = typeof Language[keyof typeof Language];

type Translations = {
  [key in LanguageType]: {
    [key: string]: string;
  };
};

const translations: Translations = {
  [Language.EN]: {
    login_title: "Welcome Back",
    login_subtitle: "Sign in to access your auction tools",
    username: "Username",
    password: "Password",
    sign_in: "Sign In",
    logging_in: "Signing in...",
    products: "Auction Tools",
    valuation_title: "Predictive Lot Value",
    valuation_desc: "Get an estimated value range and reasoning.",
    enhancer_title: "Lot Quality Enhancer",
    enhancer_desc: "Generate professional descriptions for your lots.",
    similar_title: "Similar Lots",
    similar_desc: "Find comparable items from past auctions.",
    chat_placeholder: "Type a description or paste an image URL...",
    send: "Send",
    history: "History",
    admin_dashboard: "Admin Dashboard",
    create_user: "Create User",
    allowed_products: "Allowed Products",
    role: "Role",
    actions: "Actions",
    no_access: "You do not have access to this product.",
    logout: "Logout",
  },
  [Language.NL]: {
    login_title: "Welkom Terug",
    login_subtitle: "Log in om toegang te krijgen tot uw veilingtools",
    username: "Gebruikersnaam",
    password: "Wachtwoord",
    sign_in: "Inloggen",
    logging_in: "Inloggen...",
    products: "Veilingtools",
    valuation_title: "Voorspellende Kavelwaarde",
    valuation_desc: "Krijg een geschat waardebereik en onderbouwing.",
    enhancer_title: "Kavel Kwaliteitsverbeteraar",
    enhancer_desc: "Genereer professionele beschrijvingen voor uw kavels.",
    similar_title: "Vergelijkbare Kavels",
    similar_desc: "Vind vergelijkbare items uit eerdere veilingen.",
    chat_placeholder: "Typ een beschrijving of plak een afbeeldings-URL...",
    send: "Versturen",
    history: "Geschiedenis",
    admin_dashboard: "Beheerdersdashboard",
    create_user: "Gebruiker Aanmaken",
    allowed_products: "Toegestane Producten",
    role: "Rol",
    actions: "Acties",
    no_access: "U heeft geen toegang tot dit product.",
    logout: "Uitloggen",
  },
  [Language.SW]: {
    login_title: "Välkommen Tillbaka",
    login_subtitle: "Logga in för att komma åt dina auktionsverktyg",
    username: "Användarnamn",
    password: "Lösenord",
    sign_in: "Logga in",
    logging_in: "Loggar in...",
    products: "Auktionsverktyg",
    valuation_title: "Prediktivt Värde",
    valuation_desc: "Få ett uppskattat värdeintervall och motivering.",
    enhancer_title: "Kvalitetsförbättrare",
    enhancer_desc: "Generera professionella beskrivningar för dina objekt.",
    similar_title: "Liknande Objekt",
    similar_desc: "Hitta jämförbara föremål från tidigare auktioner.",
    chat_placeholder: "Skriv en beskrivning eller klistra in en bild-URL...",
    send: "Skicka",
    history: "Historik",
    admin_dashboard: "Adminpanel",
    create_user: "Skapa Användare",
    allowed_products: "Tillåtna Produkter",
    role: "Roll",
    actions: "Åtgärder",
    no_access: "Du har inte tillgång till denna produkt.",
    logout: "Logga ut",
  },
  [Language.DA]: {
    login_title: "Velkommen Tilbage",
    login_subtitle: "Log ind for at få adgang til dine auktionsværktøjer",
    username: "Brugernavn",
    password: "Password",
    sign_in: "Log ind",
    logging_in: "Logger ind...",
    products: "Auktionsværktøjer",
    valuation_title: "Forudsigende Værdi",
    valuation_desc: "Få et estimeret værdiinterval og begrundelse.",
    enhancer_title: "Kvalitetsforbedrer",
    enhancer_desc: "Generer professionelle beskrivelser til dine varer.",
    similar_title: "Lignende Varer",
    similar_desc: "Find sammenlignelige genstande fra tidligere auktioner.",
    chat_placeholder: "Skriv en beskrivelse eller indsæt en billed-URL...",
    send: "Send",
    history: "Historik",
    admin_dashboard: "Admin Dashboard",
    create_user: "Opret Bruger",
    allowed_products: "Tilladte Produkter",
    role: "Rolle",
    actions: "Handlinger",
    no_access: "Du har ikke adgang til dette produkt.",
    logout: "Log ud",
  },
};

type I18nContextType = {
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<LanguageType>(Language.EN);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
