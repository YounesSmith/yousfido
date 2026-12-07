/* Yousfido — données du jeu */
var YF = YF || {};
YF.BOARD = {"X": [62, 100, 138, 178, 216, 254, 293, 330, 368, 404, 442, 481, 523, 565, 606, 647, 689, 730, 771, 810, 849, 887, 925, 963, 1002, 1039, 1078, 1115, 1154, 1192], "Y": [69, 107, 144, 181, 216, 252, 290, 329, 368, 406, 444, 480, 517, 554, 591, 629, 669, 706, 744, 782, 820, 856, 894, 932, 970, 1007, 1043, 1080, 1117, 1153, 1191], "corridor": [[1, 9], [1, 19], [2, 9], [2, 19], [3, 9], [3, 19], [4, 9], [4, 19], [5, 9], [5, 19], [6, 9], [6, 19], [7, 0], [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8], [7, 9], [7, 10], [7, 11], [7, 12], [7, 13], [7, 14], [7, 15], [7, 16], [7, 17], [7, 18], [7, 19], [7, 20], [7, 21], [7, 22], [7, 23], [7, 24], [7, 25], [7, 26], [7, 27], [7, 28], [8, 8], [8, 9], [8, 10], [8, 11], [8, 12], [8, 15], [8, 16], [8, 17], [8, 21], [8, 22], [8, 23], [8, 24], [8, 25], [8, 26], [8, 27], [8, 28], [9, 8], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15], [9, 16], [9, 17], [9, 18], [9, 19], [9, 20], [10, 8], [10, 10], [10, 18], [10, 19], [10, 20], [11, 8], [11, 9], [11, 10], [11, 18], [11, 19], [11, 20], [12, 8], [12, 9], [12, 10], [12, 18], [12, 19], [12, 20], [13, 8], [13, 9], [13, 10], [13, 18], [13, 19], [13, 20], [14, 8], [14, 9], [14, 10], [14, 18], [14, 19], [14, 20], [15, 0], [15, 1], [15, 2], [15, 3], [15, 4], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9], [15, 10], [15, 18], [15, 19], [15, 20], [16, 8], [16, 9], [16, 10], [16, 18], [16, 19], [16, 20], [17, 8], [17, 9], [17, 10], [17, 18], [17, 19], [17, 20], [18, 8], [18, 9], [18, 10], [18, 18], [18, 20], [18, 21], [18, 22], [18, 23], [18, 24], [18, 25], [18, 26], [18, 27], [18, 28], [19, 8], [19, 9], [19, 10], [19, 11], [19, 13], [19, 14], [19, 15], [19, 16], [19, 17], [19, 18], [19, 20], [19, 21], [19, 22], [19, 24], [19, 25], [19, 26], [19, 27], [19, 28], [20, 8], [20, 9], [20, 10], [20, 11], [20, 13], [20, 14], [20, 15], [20, 16], [20, 17], [20, 18], [20, 20], [20, 21], [20, 22], [20, 23], [20, 24], [20, 25], [20, 26], [20, 27], [20, 28], [21, 0], [21, 1], [21, 2], [21, 3], [21, 4], [21, 5], [21, 6], [21, 7], [21, 8], [21, 9], [21, 10], [21, 11], [21, 12], [21, 13], [21, 14], [21, 15], [21, 16], [21, 17], [21, 18], [21, 19], [21, 20], [21, 21], [21, 22], [21, 23], [21, 24], [21, 25], [21, 26], [21, 27], [21, 28], [22, 8], [22, 9], [22, 19], [22, 20], [23, 8], [23, 9], [23, 19], [23, 20], [24, 8], [24, 9], [24, 19], [24, 20], [25, 8], [25, 9], [25, 19], [25, 20], [26, 8], [26, 9], [26, 19], [26, 20], [27, 8], [27, 9], [27, 19], [27, 20], [28, 8], [28, 9], [28, 19], [28, 20]], "rooms": {"hall": {"nom": "Grand hall d'entrée", "box": [0, 8, 0, 6], "doors": [[3, 9], [7, 4]], "center": [233, 199]}, "biblio": {"nom": "Bibliothèque", "box": [10, 18, 0, 6], "doors": [[7, 14]], "center": [626, 199]}, "cuisine": {"nom": "Cuisine médiévale", "box": [20, 28, 0, 6], "doors": [[7, 24]], "center": [1020, 199]}, "manger": {"nom": "Salle à manger", "box": [0, 7, 8, 14], "doors": [[12, 8], [15, 3]], "center": [215, 498]}, "cave": {"nom": "Cave à bières", "box": [0, 7, 16, 20], "doors": [[18, 8]], "center": [215, 762]}, "trophees": {"nom": "Salle des trophées de chasse", "box": [21, 28, 9, 17], "doors": [[13, 20], [18, 24]], "center": [1039, 575]}, "chapelle": {"nom": "Chapelle", "box": [0, 7, 22, 29], "doors": [[25, 8]], "center": [215, 1042]}, "bal": {"nom": "Salle de bal", "box": [10, 18, 22, 29], "doors": [[21, 14]], "center": [626, 1042]}, "donjon": {"nom": "Tour du donjon", "box": [21, 28, 22, 29], "doors": [[25, 20]], "center": [1039, 1042]}}, "secret": {"hall": "donjon", "donjon": "hall", "cuisine": "chapelle", "chapelle": "cuisine"}, "starts": {"bleu": {"px": [420, 82], "enter": [1, 9]}, "bordeaux": {"px": [836, 82], "enter": [1, 19]}, "violet": {"px": [33, 626], "enter": [15, 0]}, "ivoire": {"px": [1221, 626], "enter": [18, 28]}, "vert": {"px": [404, 1183], "enter": [28, 9]}, "jaune": {"px": [850, 1183], "enter": [28, 19]}}, "size": 1254};

YF.CHARS = [
  {id:'younes', nom:'Younes Smith', court:'Younes', metier:'Le Comptable', couleur:'#1d2b6b', couleurNom:'bleu nuit', start:'bleu'},
  {id:'halima', nom:'Halima Smith', court:'Halima', metier:'La Directrice Marketing', couleur:'#7a1020', couleurNom:'bordeaux', start:'bordeaux'},
  {id:'amin', nom:'Amin 3afrite', court:'Amin', metier:"L'Étudiant Farceur", couleur:'#1e6b3a', couleurNom:'vert émeraude', start:'vert'},
  {id:'zahira', nom:'Zahira Ilictriciti', court:'Zahira', metier:'La Cheffe Pizzaïolo', couleur:'#d4a017', couleurNom:'jaune doré', start:'jaune'},
  {id:'nasr', nom:'Nasr Edine Allé ?', court:'Nasr Edine', metier:'Le Brasseur', couleur:'#5b2a86', couleurNom:'violet', start:'violet'},
  {id:'fayzou', nom:'Fayzou', court:'Fayzou', metier:"La Cheffe d'Entreprise", couleur:'#efe6cf', couleurNom:'ivoire', start:'ivoire'}
];
YF.WEAPONS = [
  {id:'couteau', nom:'Couteau de cuisine', le:'le couteau de cuisine'},
  {id:'corde', nom:'Corde à sauter', le:'la corde à sauter'},
  {id:'marteau', nom:'Marteau', le:'le marteau'},
  {id:'pantoufle', nom:'Pantoufle en plastique', le:'la pantoufle en plastique'},
  {id:'decapsuleur', nom:'Décapsuleur', le:'le décapsuleur'},
  {id:'bottine', nom:'Bottine italienne de luxe', le:'la bottine italienne'}
];
YF.ROOMS = [
  {id:'hall', nom:"Grand hall d'entrée", dans:"dans le grand hall"},
  {id:'biblio', nom:'Bibliothèque', dans:'dans la bibliothèque'},
  {id:'cuisine', nom:'Cuisine médiévale', dans:'dans la cuisine'},
  {id:'manger', nom:'Salle à manger', dans:'dans la salle à manger'},
  {id:'cave', nom:'Cave à bières', dans:'dans la cave à bières'},
  {id:'trophees', nom:'Salle des trophées', dans:'dans la salle des trophées'},
  {id:'chapelle', nom:'Chapelle', dans:'dans la chapelle'},
  {id:'bal', nom:'Salle de bal', dans:'dans la salle de bal'},
  {id:'donjon', nom:'Tour du donjon', dans:'dans la tour du donjon'}
];
YF.byId = function (id) {
  var all = YF.CHARS.concat(YF.WEAPONS, YF.ROOMS);
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
};
YF.kind = function (id) {
  for (var i = 0; i < YF.CHARS.length; i++) if (YF.CHARS[i].id === id) return 'suspect';
  for (i = 0; i < YF.WEAPONS.length; i++) if (YF.WEAPONS[i].id === id) return 'arme';
  return 'piece';
};
YF.cardImg = function (base, id) {
  var k = YF.kind(id);
  return base + (k === 'piece' ? 'piece_' + id + '.jpg' : 'carte_' + id + '.png');
};
