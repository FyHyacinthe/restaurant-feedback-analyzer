"""Rapport HTML Evidently AI (dérive des données)."""
import logging
import warnings

from .features import CATEGORICAL_FEATURES, FEATURES, NUMERIC_FEATURES

log = logging.getLogger(__name__)


def build_html_report(reference, current, path):
    """Retourne le chemin du rapport, ou None si Evidently est indisponible ou échoue."""
    try:
        from evidently import DataDefinition, Dataset, Report
        from evidently.presets import DataDriftPreset
    except ImportError as exc:
        log.warning("Evidently n'est pas installé, rapport HTML ignoré : %s", exc)
        return None

    try:
        definition = DataDefinition(
            numerical_columns=NUMERIC_FEATURES,
            categorical_columns=CATEGORICAL_FEATURES,
        )
        ref_ds = Dataset.from_pandas(reference[FEATURES], data_definition=definition)
        cur_ds = Dataset.from_pandas(current[FEATURES], data_definition=definition)
        with warnings.catch_warnings():
            # Colonnes constantes : avertissements numpy d'Evidently sans conséquence
            warnings.simplefilter("ignore", RuntimeWarning)
            snapshot = Report([DataDriftPreset()]).run(cur_ds, ref_ds)
            path.parent.mkdir(parents=True, exist_ok=True)
            snapshot.save_html(str(path))
        return path
    except Exception as exc:  # noqa: BLE001 - le JSON reste produit même si Evidently échoue
        log.warning("Rapport Evidently non généré : %s", exc)
        return None
