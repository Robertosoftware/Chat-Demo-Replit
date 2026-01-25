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
    chat_placeholder_similar: "Add optional notes about the lot...",
    send: "Send",
    history: "History",
    history_viewing: "Viewing a saved interaction",
    history_back: "Back to latest",
    history_delete: "Delete interaction",
    history_empty: "No history yet.",
    history_image_alt: "History image thumbnail",
    admin_dashboard: "Admin Dashboard",
    create_user: "Create User",
    allowed_products: "Allowed Products",
    role: "Role",
    actions: "Actions",
    no_access: "You do not have access to this product.",
    logout: "Logout",
    image_upload: "Add photo",
    image_preview_alt: "Uploaded preview",
    image_remove: "Remove image",
    image_required: "Please add a photo to find similar lots.",
    image_invalid_type: "Unsupported file type. Please upload an image.",
    image_too_large: "Image is too large. Max size is 5MB.",
    image_only: "Image only",
    image_none: "No image",
    delete_conversation_title: "Delete Conversation",
    delete_conversation_description: "Are you sure you want to delete this conversation? This action cannot be undone.",
    cancel: "Cancel",
    delete: "Delete",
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
    chat_placeholder_similar: "Voeg optionele notities over de kavel toe...",
    send: "Versturen",
    history: "Geschiedenis",
    history_viewing: "Opgeslagen interactie bekijken",
    history_back: "Terug naar recent",
    history_delete: "Interactie verwijderen",
    history_empty: "Nog geen geschiedenis.",
    history_image_alt: "Voorbeeldafbeelding",
    admin_dashboard: "Beheerdersdashboard",
    create_user: "Gebruiker Aanmaken",
    allowed_products: "Toegestane Producten",
    role: "Rol",
    actions: "Acties",
    no_access: "U heeft geen toegang tot dit product.",
    logout: "Uitloggen",
    image_upload: "Foto toevoegen",
    image_preview_alt: "Geüploade voorbeeld",
    image_remove: "Afbeelding verwijderen",
    image_required: "Voeg een foto toe om vergelijkbare kavels te vinden.",
    image_invalid_type: "Onjuist bestandstype. Upload een afbeelding.",
    image_too_large: "Afbeelding is te groot. Maximaal 5MB.",
    image_only: "Alleen afbeelding",
    image_none: "Geen afbeelding",
    delete_conversation_title: "Gesprek Verwijderen",
    delete_conversation_description: "Weet je zeker dat je dit gesprek wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.",
    cancel: "Annuleren",
    delete: "Verwijderen",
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
    chat_placeholder_similar: "Lägg till valfria anteckningar om objektet...",
    send: "Skicka",
    history: "Historik",
    history_viewing: "Visar en sparad interaktion",
    history_back: "Tillbaka till senaste",
    history_delete: "Radera interaktion",
    history_empty: "Ingen historik ännu.",
    history_image_alt: "Förhandsbild",
    admin_dashboard: "Adminpanel",
    create_user: "Skapa Användare",
    allowed_products: "Tillåtna Produkter",
    role: "Roll",
    actions: "Åtgärder",
    no_access: "Du har inte tillgång till denna produkt.",
    logout: "Logga ut",
    image_upload: "Lägg till bild",
    image_preview_alt: "Uppladdad förhandsbild",
    image_remove: "Ta bort bild",
    image_required: "Lägg till en bild för att hitta liknande objekt.",
    image_invalid_type: "Fel filtyp. Ladda upp en bild.",
    image_too_large: "Bilden är för stor. Max 5MB.",
    image_only: "Endast bild",
    image_none: "Ingen bild",
    delete_conversation_title: "Ta Bort Konversation",
    delete_conversation_description: "Är du säker på att du vill ta bort denna konversation? Denna åtgärd kan inte ångras.",
    cancel: "Avbryt",
    delete: "Ta Bort",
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
    chat_placeholder_similar: "Tilføj valgfrie noter om varen...",
    send: "Send",
    history: "Historik",
    history_viewing: "Viser en gemt interaktion",
    history_back: "Tilbage til seneste",
    history_delete: "Slet interaktion",
    history_empty: "Ingen historik endnu.",
    history_image_alt: "Miniaturebillede",
    admin_dashboard: "Admin Dashboard",
    create_user: "Opret Bruger",
    allowed_products: "Tilladte Produkter",
    role: "Rolle",
    actions: "Handlinger",
    no_access: "Du har ikke adgang til dette produkt.",
    logout: "Log ud",
    image_upload: "Tilføj billede",
    image_preview_alt: "Uploadet forhåndsvisning",
    image_remove: "Fjern billede",
    image_required: "Tilføj et billede for at finde lignende varer.",
    image_invalid_type: "Forkert filtype. Upload et billede.",
    image_too_large: "Billedet er for stort. Maks 5MB.",
    image_only: "Kun billede",
    image_none: "Intet billede",
    delete_conversation_title: "Slet Samtale",
    delete_conversation_description: "Er du sikker på, at du vil slette denne samtale? Denne handling kan ikke fortrydes.",
    cancel: "Annuller",
    delete: "Slet",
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
