/* Brio — adresse du serveur de rappels (Cloudflare Worker « brio-rappels »).
   Laisse vide tant que le Worker n'est pas créé : les rappels marchent alors en mode local.
   Une fois le Worker créé (voir GUIDE-configuration.txt (partie 4)), colle son adresse ici, par ex. :
   window.BRIO_PUSH_URL = 'https://brio-rappels.ton-compte.workers.dev'; */
window.BRIO_PUSH_URL = window.BRIO_PUSH_URL || '';
