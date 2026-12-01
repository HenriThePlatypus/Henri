// ============================================================
// WALDWACHT — Story, Kapitel, Tagebuch
// Prototyp: 5 Tage, Twist-Andeutung am Ende
// ============================================================

const STORY = {

  intro: {
    label: "TAG 1 — DIENSTANTRITT",
    title: "Brief vom Forstamt Talend",
    text:
"An den neuen Wärter des Turms 7, Talend.\n\n" +
"Hiermit übernehmen Sie die Schicht von Herrn Werner Halm, " +
"vierzig Jahre im Dienst, kein Ruhestand gemeldet.\n\n" +
"Die Gegend ist ruhig. Die Ausrüstung funktioniert. " +
"Das Budget kommt vom Amt, je nach Leistung. " +
"Bestellen Sie über die Funkzentrale, was Sie brauchen.\n\n" +
"Werner hat den Turm in gutem Zustand hinterlassen. " +
"Sein Tagebuch liegt auf dem Tisch. Es gehört dem Archiv — " +
"aber lesen dürfen Sie es trotzdem.\n\n" +
"Willkommen in Talend.\n\n— Forstamt Talend, Verwaltung"
  },

  chapters: [
    {
      day: 2,
      label: "TAG 2",
      title: "Seite 1 — Werners Handschrift",
      text:
"40 Jahre. Man zählt die Jahre nicht, man zählt die Brände.\n\n" +
"Der Wald hier ist anders als jeder andere. Das sagen alle, " +
"die länger als einen Sommer bleiben. Er ist still, wenn er " +
"still sein soll, und er ist zu still, wenn er nicht soll.\n\n" +
"Die Leute im Tal lachen über mich. Wärter Halm, der Waldmensch, " +
"der mehr mit den Bäumen spricht als mit Menschen.\n\n" +
"Sie hören nicht zu. Aber Sie, neuer Wärter — hören Sie zu.\n\n— W.H."
    },
    {
      day: 3,
      label: "TAG 3",
      title: "Seite 2 — Die Rechnung",
      text:
"Ich habe die Brände dreißig Jahre lang gezählt. Nachts, " +
"mit Bleistift, auf der Rückseite der Dienstpläne.\n\n" +
"Wissen Sie, was auffällt? Sie kommen fast nie aus dem Süden.\n" +
"Fast nie aus dem Westen. Der Wald brennt, wo er brennen will, " +
"sagen die Akten. Aber der Wald hat eine Richtung. Und die " +
"Richtung hat einen Grund.\n\n" +
"Ich habe dem Amt geschrieben. Zweimal. Man hat geantwortet: " +
"„Wärter Halm, bitte nur meldepflichtige Vorkommnisse erfassen.“\n\n" +
"Also zähle ich weiter. Alleine.\n\n— W.H."
    },
    {
      day: 4,
      label: "TAG 4",
      title: "Seite 3 — Die Lichter",
      text:
"Letzte Nacht habe ich sie wieder gesehen.\n\n" +
"Nicht Laternen. Nicht Glühwürmchen. Lichter, die zwischen " +
"den Stämmen stehen, wie Menschen, die warten. Sie kommen " +
"nur, wenn der Nebel tief liegt, und sie verschwinden, " +
"sobald man hinschaut, als wüssten sie, wo meine Augen sind.\n\n" +
"Ich habe den Fernrohrstand auf dem Nordmast verstellt. " +
"Von dort sieht man die Lichtung, die auf keiner Karte steht.\n\n" +
"Das Amt braucht das nicht zu wissen. Sie auch nicht, " +
"wenn Sie klug sind.\n\n— W.H."
    },
    {
      day: 5,
      label: "TAG 5",
      title: "Seite 4 — Die letzte Seite",
      text:
"Neuer Wärter. Wenn Sie das lesen, bin ich hinausgegangen.\n\n" +
"Nicht fortgegangen. Hinausgegangen. In den Wald, zur Lichtung, " +
"die es nicht gibt. Ich will es endlich wissen.\n\n" +
"Halten Sie die Wacht, während ich weg bin. Das ist alles, " +
"was ich Sie bitte. Melden Sie die Brände, zählen Sie die Sterne.\n\n" +
"Und wenn Sie nachts einen Stern zählen und es ist einer zu " +
"wenig — dann schreiben Sie es auf. Nicht dem Amt. Aufschreiben.\n\n" +
"Der Wald wartet nicht ewig.\n\n— Werner Halm, Wärter, Tag 14.612"
    }
  ],

  ending: {
    text:
"Der Funk schweigt. Über dem Tal geht die fünfte Nacht zu Ende.\n\n" +
"Werner ist nicht zurückgekommen. Die Lichter zwischen den Bäumen " +
"sind diese Nacht nicht gesehen worden — oder sie wurden nicht " +
"als das erkannt, was sie sind.\n\n" +
"Sie stehen am Fenster. Der Wald atmet. Irgendwo vorne, tief " +
"zwischen den Stämmen, steht eine Lichtung, die auf keiner Karte steht.\n\n" +
"KAPITEL 2: Der Stern, der fehlt — im vollen Spiel.\n\n" +
"Danke fürs Testen des Prototypen."
  },

  // Zeilen, die der Funk zu besonderen Momenten funkt
  radioLines: {
    firstFire: "Funk: „Erster Brand. Konzentriert melden, die Crew braucht Zielpunkte.“",
    firstReport: "Funk: „Bestätigt. Crew rollt. So läuft's, neuer Wärter.“",
    firstNight: "Funk: „Nachtbeginn, Turm 7. Hier draußen wird's... still. Bleib wach.“",
    forestLow: "Funk: „Waldbestand kritisch, Turm 7. Wir können uns Verluste nicht lange leisten.“",
    werner: "Funk: „...Turm 7? Da war doch — nein. Vergessen Sie es. Gute Schicht.“"
  }
};
