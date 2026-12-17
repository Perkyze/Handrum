# Diagrammes : du plan ESP32 au Pico

*Diagrammes*

**Premier diagramme (novembre).** Des piezo sous les pads, lus par un ESP32 DevKitC, qui envoie du MIDI à l'app par le port série.

```mermaid
flowchart LR
  A[Pads piezo] --> B[ESP32 DevKitC] -->|MIDI par port série| C[App : Connecter en série]
```

Le problème : le DevKitC a pas d'USB natif, donc fallait cliquer « Connecter en série » dans l'app, ou rouler un script sur l'ordi pour que ça marche ailleurs. Et un ESP32 lit juste 6 pads analogiques, on en avait 8.

**Diagramme final.** Des boutons à la place des piezo, et un Raspberry Pi Pico. Le Pico se branche comme un clavier USB : chaque bouton tape une touche. Rien à installer, rien à connecter.

```mermaid
flowchart LR
  A[8 boutons] --> B[Raspberry Pi Pico] -->|clavier USB : 2 3 4 8 9 0 V N| C[App Handrum dans le navigateur] --> D[Son]
```

**Câblage.** Chaque bouton : une patte sur sa broche (GP2 à GP9, dans l'ordre des pads), la patte en diagonale au GND. Pas de résistance, le Pico a des pull-ups internes. Le code est dans [`firmware/handpad_pico`](../firmware/handpad_pico/handpad_pico.ino).

---

[← Contexte](00-contexte.md) · [Journal](../README.md) · [Premier test avec le Raspberry Pi →](02-premier-test.md)
