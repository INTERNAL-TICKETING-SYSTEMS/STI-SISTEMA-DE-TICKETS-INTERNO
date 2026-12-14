
import { useEffect, useState } from 'react';
import {
  Accessibility,
  Contrast,
  Minus,
  Plus,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';

type FontScale = 'normal' | 'large' | 'extra-large';

interface AccessibilityPreferences {
  fontScale: FontScale;
  highContrast: boolean;
  reducedMotion: boolean;
  simplified: boolean;
}

const STORAGE_KEY = 'sti_accessibility_preferences';

const defaultPreferences: AccessibilityPreferences = {
  fontScale: 'normal',
  highContrast: false,
  reducedMotion: false,
  simplified: false,
};

function readPreferences(): AccessibilityPreferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return { ...defaultPreferences, ...JSON.parse(saved) };
    }
  } catch {
    // Mantém as configurações padrão.
  }

  return defaultPreferences;
}

interface AccessibilityPanelProps {
  applyPreferences?: boolean;
}

export default function AccessibilityPanel({
  applyPreferences = true,
}: AccessibilityPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [preferences, setPreferences] =
    useState<AccessibilityPreferences>(readPreferences);

  // Aplica os recursos visuais somente quando permitido.
  useEffect(() => {
    const root = document.documentElement;

    if (!applyPreferences) {
      delete root.dataset.fontScale;
      delete root.dataset.highContrast;
      delete root.dataset.reducedMotion;
      delete root.dataset.simplified;
      return;
    }

    root.dataset.fontScale = preferences.fontScale;
    root.dataset.highContrast = String(preferences.highContrast);
    root.dataset.reducedMotion = String(preferences.reducedMotion);
    root.dataset.simplified = String(preferences.simplified);

    return () => {
      delete root.dataset.fontScale;
      delete root.dataset.highContrast;
      delete root.dataset.reducedMotion;
      delete root.dataset.simplified;
    };
  }, [preferences, applyPreferences]);

  // Salva as preferências mesmo quando estiver na tela de login.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // As preferências continuam disponíveis durante a sessão.
    }
  }, [preferences]);

  const updatePreference = <K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K],
  ) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const resetPreferences = () => {
    setPreferences(defaultPreferences);
  };

  return (
    <div className="sti-accessibility-widget">
      <button
        type="button"
        className="sti-accessibility-trigger"
        onClick={() => setIsOpen((current) => !current)}
        aria-label="Abrir recursos de acessibilidade"
        aria-expanded={isOpen}
        aria-controls="sti-accessibility-panel"
      >
        {isOpen ? <X size={24} /> : <Accessibility size={24} />}
      </button>

      {isOpen && (
        <section
          id="sti-accessibility-panel"
          className="sti-accessibility-panel"
          role="region"
          aria-labelledby="sti-accessibility-title"
        >
          <header className="sti-accessibility-header">
            <div>
              <h2 id="sti-accessibility-title">
                Acessibilidade
              </h2>
              <p>Personalize sua experiência no STI.</p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar painel de acessibilidade"
            >
              <X size={20} />
            </button>
          </header>

          <div className="sti-accessibility-content">
            <div className="sti-accessibility-group">
              <h3>Tamanho do texto</h3>

              <div className="sti-accessibility-actions">
                <button
                  type="button"
                  onClick={() =>
                    updatePreference(
                      'fontScale',
                      preferences.fontScale === 'extra-large'
                        ? 'large'
                        : 'normal',
                    )
                  }
                  aria-label="Diminuir tamanho do texto"
                  disabled={preferences.fontScale === 'normal'}
                >
                  <Minus size={18} />
                </button>

                <span aria-live="polite">
                  {preferences.fontScale === 'normal'
                    ? 'Normal'
                    : preferences.fontScale === 'large'
                      ? 'Grande'
                      : 'Muito grande'}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    updatePreference(
                      'fontScale',
                      preferences.fontScale === 'normal'
                        ? 'large'
                        : 'extra-large',
                    )
                  }
                  aria-label="Aumentar tamanho do texto"
                  disabled={preferences.fontScale === 'extra-large'}
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="sti-accessibility-group">
              <h3>Visualização</h3>

              <label className="sti-accessibility-option">
                <span>
                  <Contrast size={18} />
                  Alto contraste
                </span>
                <input
                  type="checkbox"
                  checked={preferences.highContrast}
                  onChange={(event) =>
                    updatePreference('highContrast', event.target.checked)
                  }
                />
              </label>

              <label className="sti-accessibility-option">
                <span>
                  <Zap size={18} />
                  Reduzir animações
                </span>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(event) =>
                    updatePreference('reducedMotion', event.target.checked)
                  }
                />
              </label>

              <label className="sti-accessibility-option">
                <span>
                  <Accessibility size={18} />
                  Interface simplificada
                </span>
                <input
                  type="checkbox"
                  checked={preferences.simplified}
                  onChange={(event) =>
                    updatePreference('simplified', event.target.checked)
                  }
                />
              </label>
            </div>
          </div>

          <footer className="sti-accessibility-footer">
            <button type="button" onClick={resetPreferences}>
              <RotateCcw size={16} />
              Restaurar padrão
            </button>
          </footer>
        </section>
      )}
    </div>
  );
}
