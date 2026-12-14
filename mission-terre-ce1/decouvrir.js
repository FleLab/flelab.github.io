"use strict";

{
  const discovery = document.getElementById("discover-dialog");
  const audioStatus = document.getElementById("audio-status");

  function focusGame() {
    const rollButton = document.getElementById("roll");
    (rollButton.disabled ? document.querySelector(".cell:not(:disabled)") : rollButton)?.focus();
  }

  document.getElementById("discover").addEventListener("click", () => discovery.showModal());
  document.getElementById("play").addEventListener("click", focusGame);
  discovery.addEventListener("close", () => {
    window.speechSynthesis?.cancel();
    focusGame();
  });

  discovery.querySelectorAll("[data-speak]").forEach(button => {
    button.addEventListener("click", () => {
      const synth = window.speechSynthesis;
      const showError = () => {
        audioStatus.textContent = "La lecture audio est indisponible sur cet appareil.";
        audioStatus.hidden = false;
      };
      if (!synth || !window.SpeechSynthesisUtterance) {
        showError();
        return;
      }
      audioStatus.hidden = true;
      synth.cancel();
      const voice = new SpeechSynthesisUtterance(button.previousElementSibling.textContent);
      voice.lang = "fr-FR";
      voice.rate = .85;
      voice.onerror = event => {
        if (event.error !== "interrupted" && event.error !== "canceled") showError();
      };
      synth.speak(voice);
    });
  });
}
