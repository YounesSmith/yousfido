/* Yousfido — configuration */
var YF = YF || {};
YF.CONFIG = {
  // adresse publique de la page « manette » ouverte par le QR code
  phoneUrl: 'https://yousfido.github.io/',
  brokers: [
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://broker.emqx.io:8084/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ]
};
(function () {
  // pour les tests : ?broker=ws://... et ?phone=http://...
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('broker')) YF.CONFIG.brokers = [q.get('broker')];
    if (q.get('phone')) YF.CONFIG.phoneUrl = q.get('phone');
  } catch (e) {}
})();
