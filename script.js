/* ================================================
   Éléonore & Hubert — Wedding Website
   ================================================ */

// ── Config ──────────────────────────────────────
const CONFIG = {
  password:    'CrillonEH2027',
  sessionKey:  'weddingAccess',
  defaultLang: 'en',
};

// Paste your Google Apps Script Web App URL here after deploying Code.gs
// Apps Script Web App URL. This changes whenever a NEW deployment is created
// (rather than editing the existing one and picking "New version"), and the
// site then silently talks to whichever older deployment this still names.
const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbw5I6qwAYXmzVEtqRG8vpa02-1hwdifOkegQXehHQgER6GwzxD52GXn9BzzzO_s2UWa/exec';

// ── Event Data ──────────────────────────────────
// The weekend is two separate events. A downloaded .ics carries both at
// once; the web-calendar providers below take one event per link, so the
// Friday cocktail is offered as its own explicit second click.
const EVENT = {
  title:       'Eléonore & Hubert',
  startUtc:    '20270626T090000Z',   // 11:00 CEST = 09:00 UTC
  endUtc:      '20270626T215900Z',   // 23:59 CEST = 21:59 UTC
  startLocal:  '20270626T110000',
  endLocal:    '20270626T235900',
  startPlain:  '2027-06-26T11:00:00',
  endPlain:    '2027-06-26T23:59:00',
  timezone:    'Europe/Paris',
  location:    'Domaine des Pins, 1100 Chemin de Mormoiron par les Mourands, 84410 Crillon-le-Brave, France',
  description: 'Wedding celebration in Provence.',
  uid:         'eleonore-hubert-2027-06-26@wedding',
};

const EVENT_FRIDAY = {
  title:       'Eléonore & Hubert — Cocktail',
  startUtc:    '20270625T170000Z',   // 19:00 CEST = 17:00 UTC
  endUtc:      '20270625T200000Z',   // 22:00 CEST = 20:00 UTC
  startLocal:  '20270625T190000',
  endLocal:    '20270625T220000',
  startPlain:  '2027-06-25T19:00:00',
  endPlain:    '2027-06-25T22:00:00',
  timezone:    'Europe/Paris',
  location:    'Château Pesquié, Mormoiron, France',
  description: 'Cocktail evening the night before the wedding.',
  uid:         'eleonore-hubert-2027-06-25-cocktail@wedding',
};

// ── Translations ────────────────────────────────
const T = {
  en: {
    nav_before:          'Before the day',
    before_title:        'Before the day',
    cal_lead:            'Saturday 26 June 2027, in Provence. Add it to your calendar now.',
    cal_title:           'Save the date',
    btn_calendar:        'Add to my calendar',
    songs_lead:          'We are putting the playlist together. If there is a song you would like to hear, add it here.',
    gate_date:           '26 June 2027 · Crillon-le-Brave',
    gate_label:          'Enter your invitation code',
    gate_submit:         'Enter',
    gate_error:          'Incorrect code. Please try again.',
    nav_welcome:         'Welcome',
    nav_programme:       'Programme',
    nav_accommodation:   'Accommodation',
    nav_activities:      'Activities',
    nav_dresscode:       'Dress Code',
    nav_weekend:         'The weekend',
    nav_staying:         'Coming & staying',
    nav_gifts:           'Gift list',
    gifts_title:         'Gift list',
    gifts_intro:         'Your presence is the whole of it, and nothing here is expected. If you would like to mark the day with something, these are our ideas — contributions towards them, with nothing to bring on the day.',
    gifts_filter_cat:    'Category',
    gifts_filter_budget: 'Budget',
    gifts_fam_maison:    'The house',
    gifts_fam_table:     'The table',
    gifts_fam_linge:     'Linen & comfort',
    gifts_fam_cuisine:   'Kitchen & bar',
    gifts_fam_experiences: 'Experiences',
    gifts_fam_livres:    'Books & games',
    gifts_b100:          'Up to 100 €',
    gifts_b300:          '100 to 300 €',
    gifts_b1000:         '300 to 1000 €',
    gifts_bmax:          'Over 1000 €',
    gifts_loading:       'Loading the list…',
    gifts_failed:        'The list would not load just now. Please try again in a moment.',
    gifts_choose:        'Contribute to this',
    gifts_free_btn:      'Give to the pot',
    gifts_funded:        'Fully funded — thank you',
    gifts_funded_btn:    'Already funded',
    gifts_of:            '{a} of {b}',
    gifts_free_total:    '{sum} given so far',
    gifts_eyebrow:       'A gift',
    gifts_step_amount:   'Your contribution',
    gifts_amount_rest:   'The rest of it ({a})',
    gifts_amount_free:   'Another amount',
    gifts_amount_label:  'Amount',
    gifts_step_you:      'You',
    gifts_name:          'Your name',
    gifts_email:         'Email',
    gifts_message:       'A word for us',
    gifts_step_pay:      'How to send it',
    gifts_pay_transfer:  'Bank transfer',
    gifts_pay_wero:      'Wero',
    gifts_pay_paypal:    'PayPal',
    gifts_pay_name:      'To',
    gifts_pay_amount:    'Amount',
    gifts_pay_ref:       'Reference',
    gifts_pay_refnote:   'Please put {ref} in the reference field — it is how we will recognise your gift.',
    gifts_declare_note:  'We will email you these details with your reference, so that you have them to hand when you make the transfer.',
    gifts_declare:       'Confirm my contribution',
    gifts_declaring:     'One moment…',
    gifts_thanks:        'Thank you.',
    gifts_thanks_body:   'Recorded under {ref}. The bank details and your reference are on their way to your inbox.',
    gifts_err_amount:    'Please give an amount.',
    gifts_err_name:      'Please tell us your name.',
    gifts_err_email:     'Please check the email address.',
    gifts_err_send:      'That did not go through. Please try again in a moment.',
    nav_map:             'Map',
    lang_icon_label:     'Change language',
    lang_modal_title:    'Choose your language',
    welcome_subtitle:    'We look forward to celebrating our wedding with you on',
    welcome_date:        'June 26th, 2027',
    welcome_location:    'Crillon-le-Brave, Provence',
    btn_save:            'Save the Date',
    btn_rsvp:            'Receive my invitation',
    prog_title:          'Programme',
    prog_friday:         'Friday, 25 June',
    prog_fri_name:       'Cocktail Evening',
    prog_fri_location:   'Château Pesquié',
    prog_saturday:       'Saturday, 26 June',
    prog_ceremony_name:  'Religious Ceremony',
    prog_ceremony_location: 'TBD',
    prog_reception_time: 'From 19:00',
    prog_reception_name: 'Reception',
    prog_reception_location: 'Domaine des Pins',
    accom_title:         'Accommodation',
    accom_intro:         'A curated selection of places to stay near the venue, for every preference and budget.',
    tier_luxury:         'Luxury',
    tier_boutique:       'Boutique',
    tier_charming:       'Charming',
    tier_comfortable:    'Comfortable',
    accom_distance:      'Distance:',
    accom_onsite:        'On site',
    accom_note_crillon:  'The Relais & Châteaux property at the heart of the village. Book directly for the best rates.',
    accom_note_gordes:   'Perched village hotel with panoramic views over the Luberon.',
    accom_note_baume:    "Intimate maison d'hôtes with a beautiful garden and pool.",
    accom_note_geraniums:'A family-run hotel in Le Barroux with lovely valley views.',
    accom_book:          'Book now →',
    accom_footer:        'Shuttle service details will follow closer to the date. We recommend coordinating transfers as a group.',
    filter_type:         'Type',
    filter_budget:       'Budget',
    filter_guests:       'Guests',
    filter_all:          'All',
    filter_hotel:        'Hotels',
    filter_rooms:        'Book a room',
    filter_whole:        'Whole place',
    filter_luxury:       'Luxury',
    filter_comfort:      'Comfort',
    filter_simple:       'Simple',
    filter_no_results:   'No accommodation matches your filters.',
    filter_crowd:        'Crowd',
    filter_nature:       'Nature',
    filter_heritage:     'Heritage',
    filter_wine:         'Wine',
    crowd_quiet:         'Quiet',
    crowd_popular:       'Popular',
    filter_audience:     'For',
    audience_everyone:   'Everyone',
    audience_young:      'Adventurous',
    activities_no_results: 'No activities match your filters.',
    tier_hotel:          'Hotel room',
    tier_guest_room:     'B&B room',
    tier_whole_home:     'Whole house',
    tier_gite:           'Gîte',
    accom_guests:        'guests',
    accom_up_to:         'up to',
    accom_rooms:         'rooms',
    note_crillon:        'Ultra high-end Relais & Châteaux at the heart of the village. Walking distance to the ceremony.',
    note_maison_crillon: 'Adults only. Boutique hotel, very refined. No children.',
    note_chateau_mazan:  'Large château hotel. Easiest logistics for guests travelling in bigger groups.',
    note_becaras:        'The whole house sleeps ten, and the owners also let individual B&B rooms with breakfast — so it works either way. Pool, garden and Ventoux views.',
    note_armajeva:       'Modern villa, quiet setting. Great for a small group.',
    note_aube_ventoux:   'Spacious with pool. Classic Provence feel.',
    note_gautier:        'Multiple units, good for splitting between families or friend groups.',
    note_mas_stgens:     'A 17th-century mas outside Carpentras: three houses and three apartments, 17 bedrooms in all. The largest option on this list.',
    note_maison_divine:  'A bastide in the village of Villes-sur-Auzon, at the foot of the Ventoux. Eight bedrooms, a mosaic pool and a Mediterranean garden.',
    note_moulin:         'Several gîtes on one estate, so a big group can stay together — and a few B&B rooms if you would rather book just one.',
    note_chez_nico:      'Central Bédoin. Apartments grouped together, easy to coordinate.',
    note_dom_pierres:    'Flexible capacity with pool. Good host, easy to coordinate.',
    note_mas_stjacques:  'The closest option to the venue: a five-room guest house among the vineyards, with a pool. You book one room, not the house.',
    note_jas_ventoux:    'A one-bedroom gîte with a private hot tub and a view of the Ventoux, minutes from the venue.',
    note_brin_bois:      'A tiny eco-built gîte for two, with its own terrace and use of the pool. The most affordable place on this list.',
    note_sidoine:        'Four separate little gîtes in a two-hectare park with a pool and hot tub. Each is rented on its own, so a few couples can take one each.',
    note_clos_marceau:   'A well-rated five-room B&B in the centre of Bédoin, breakfast included. You book a single room.',
    accom_search_title:      'Search & Book Directly',
    accom_search_intro:      'The fastest way to find a place to stay is to search directly on:',
    accom_search_note:       "There are plenty of accommodation options nearby, but we recommend booking early — availability fills up fast at this time of year. The closest villages are Crillon-le-Brave and Bédoin, with Caromb, Mormoiron and Mazan a short drive further for more options. Most rentals here are booked by the week in summer, and many gîtes charge extra for linen — worth checking before you book.",
    accom_suggestions_intro: 'A few of our own suggestions to get you started:',
    accom_stay_help:     'Two words worth knowing. A gîte is a self-catering holiday house rented as a whole — kitchen, bedrooms and all — which suits a family or a few couples booking together. A chambre d’hôtes is a bed & breakfast where you book a single room, breakfast included. Each card below says which it is: “Book a room” means exactly that — you never have to take a whole house.',
    activities_title:    'Activities',
    activities_intro:    'A few of our favourite ways to make the most of Provence, whether you arrive early or stay on after the celebrations.',
    activities_cat_nature:   'Walks & Bike',
    activities_cat_heritage: 'Visits & Villages',
    activities_cat_wine:     'Wineries',
    act_ventoux_name:     'Mont Ventoux',
    act_ventoux_desc:     'The mythic "Giant of Provence" — drive or cycle to the summit for panoramic views across the Vaucluse.',
    act_abeilles_name:    'Col des Abeilles',
    act_abeilles_desc:    'A quieter mountain pass through beekeeping country, popular with cyclists for its views over the Ventoux ridge.',
    act_accrobranche_name:'Ventoux Aventure (Zip-lining)',
    act_accrobranche_desc:'Treetop courses and zip lines through the pine forest — fun for the whole family.',
    act_dentelles_name:   'Dentelles de Montmirail',
    act_dentelles_desc:   'Jagged limestone ridges with walking trails and sweeping views over the vineyards below.',
    act_barroux_name:     'Château du Barroux',
    act_barroux_desc:     'A restored medieval fortress overlooking the plain, a short drive from Crillon-le-Brave.',
    act_senanque_name:    'Abbaye de Sénanque',
    act_senanque_desc:    'The iconic Cistercian abbey set among lavender fields near Gordes.',
    act_orange_name:      "Théâtre Antique d'Orange",
    act_orange_desc:      'A remarkably preserved Roman theatre and UNESCO World Heritage site.',
    act_arles_name:       'Arles',
    act_arles_desc:       'Roman arena and amphitheatre, in the town that inspired Van Gogh.',
    act_gordes_name:      'Gordes',
    act_gordes_desc:      "One of France's most beautiful perched villages, all honey-stone and hilltop views.",
    act_roussillon_name:  'Roussillon & the Sentier des Ocres',
    act_roussillon_desc:  'A walking trail through vivid red-and-ochre cliffs.',
    act_fontaine_name:    'Fontaine-de-Vaucluse',
    act_fontaine_desc:    'The spring source of the Sorgue river, with a shaded riverside village.',
    act_vaison_name:      'Vaison-la-Romaine',
    act_vaison_desc:      'Well-preserved Roman ruins and a lively Tuesday market.',
    act_pesquie_name:     'Château Pesquié',
    act_pesquie_desc:     'A family-run estate in the Ventoux appellation, known for elegant reds.',
    act_chateauneuf_name: 'Châteauneuf-du-Pape',
    act_chateauneuf_desc: "The Rhône Valley's most famous appellation, with cellar tastings throughout the village.",
    act_beaumes_name:     'Beaumes-de-Venise',
    act_beaumes_desc:     "Home of the region's celebrated sweet muscat wine.",
    act_gigondas_name:    'Gigondas',
    act_gigondas_desc:    'A postcard vineyard village at the foot of the Dentelles.',
    act_islesorgue_name:  "L'Isle-sur-la-Sorgue",
    act_islesorgue_desc:  'Antique markets and canoeing on the Sorgue — famous for its Sunday market.',
    act_ventoux_distance:      '~30 min drive',
    act_abeilles_distance:     '~35 min drive',
    act_accrobranche_distance: '~15 min drive',
    act_dentelles_distance:    '~30 min drive',
    act_barroux_distance:      '~5 min drive',
    act_senanque_distance:     '~45 min drive',
    act_orange_distance:       '~35 min drive',
    act_arles_distance:        '~1h15 drive',
    act_gordes_distance:       '~35 min drive',
    act_roussillon_distance:   '~45 min drive',
    act_fontaine_distance:     '~40 min drive',
    act_vaison_distance:       '~30 min drive',
    act_pesquie_distance:      '~10 min drive',
    act_chateauneuf_distance:  '~40 min drive',
    act_beaumes_distance:      '~20 min drive',
    act_gigondas_distance:     '~25 min drive',
    act_islesorgue_distance:   '~35 min drive',
    activities_map_note:  'A rough guide to distances from the estate — not to scale.',
    dress_title:         'Dress Code',
    dress_women:         'For Women',
    dress_men:           'For Men',
    dress_fri_label:     'Friday 25 June · Cocktail Evening',
    dress_fri_headline:  'Summer Chic',
    dress_fri_w:         'A summer dress or an elegant ensemble.',
    dress_fri_m:         'Linen or chinos with a shirt. Jacket optional, no tie needed.',
    dress_sat_label:     'Saturday 26 June · Ceremony & Reception',
    dress_sat_headline:  'Formal Attire',
    dress_sat_w:         'Evening dress, cocktail dress, or elegant ensemble.',
    dress_sat_wnote:     'The reception after the church is outdoors on grass — block heels or wedges are recommended.',
    dress_sat_m:         'A suit with a tie.',
    map_title:           'Getting There',
    map_gmaps:           'Open in Google Maps',
    map_abroad_title:    'Flying In From Abroad',
    map_option1_label:   'Option 1',
    map_option1_step1:   'Land in Paris — Charles de Gaulle (CDG) or Orly (ORY).',
    map_option1_step2:   'Take the TGV to Avignon TGV.',
    map_option1_cdg:     'From CDG, trains leave direct from the airport.',
    map_option1_orly:    'From Orly, Métro 14 runs to Gare de Lyon in about 25 minutes with no change, and TGVs leave from there (2h40).',
    map_option1_step3:   "Book a car at Avignon TGV (Sixt, Avis, Europcar — plenty of choice). It's the best way to explore the region.",
    map_option1_step4:   'Crillon-le-Brave is a 40-minute drive from Avignon TGV.',
    map_option2_label:   'Option 2',
    map_option2_step1:   'Land in Marseille at Marseille Provence Airport (MRS).',
    map_option2_step2:   'Book a car at the airport. Crillon-le-Brave is a 1h20 drive away.',
    map_paris_title:     'Arriving from Paris',
    map_paris_note:      "We don't recommend driving all the way — it takes 6–8 hours, and with the long weekend traffic, it can take even longer. Instead, take the train from Gare de Lyon to Avignon TGV (2h40), then book a car for your time in the area.",
    map_avignon_warning: 'Important: choose AVIGNON TGV — not Avignon Centre. Avignon Centre is a hassle to reach and difficult to navigate by car.',
    footer_date:         '26 June 2027 · Crillon-le-Brave, Provence',
    modal_eyebrow:       'Save the Date',
    modal_when:          '26 June 2027 · Crillon-le-Brave',
    modal_prompt:        'Choose your calendar:',
    rsvp_eyebrow:        'RSVP',
    rsvp_contact_label:  'Contact person',
    rsvp_email:          'Email address',
    rsvp_phone:          'Phone number',
    rsvp_lastname:       'Last name',
    rsvp_firstnames:     'First name(s)',
    rsvp_address:        'Postal address',
    rsvp_guests_label:   'Guests',
    rsvp_guest:          'Guest',
    rsvp_firstname:      'First name',
    rsvp_relationship:              'Relationship (optional)',
    rsvp_relationship_placeholder:  'e.g. spouse, sibling, plus-one',
    rsvp_attendance:     'Saturday — ceremony & reception',
    rsvp_attendance_hint: '26 June · Crillon-le-Brave',
    rsvp_yes:            'With joy, I will be there',
    rsvp_maybe:          'I hope to attend',
    rsvp_no:             'Regretfully, I will not be able to join',
    rsvp_friday:         'Friday evening cocktail',
    rsvp_friday_hint:    '25 June · Château Pesquié',
    rsvp_friday_yes:     'Yes, count me in',
    rsvp_friday_no:      'No, I will join on Saturday only',
    rsvp_err_friday:     'Please say whether you are coming on Friday',
    rsvp_guests_note:    'This is for the people invited alongside you — please add each of them, so that we can write to everyone by name.',
    rsvp_add:            '+ Add someone invited with you',
    rsvp_remove:         'Remove',
    rsvp_submit:         'Confirm RSVP',
    rsvp_update:         'Update RSVP',
    rsvp_err_required:   'This field is required',
    rsvp_err_email:      'Please enter a valid email address',
    rsvp_err_attendance: 'Please select an attendance option',
    rsvp_thanks:         'Thank you.',
    rsvp_edit_again:     'Change my response',
    rsvp_success_note:   'A confirmation has been sent to your email address.',
    rsvp_find_note:      "First, let's find you on our guest list.",
    rsvp_find_placeholder: 'Your name',
    rsvp_find_btn:        'Find me',
    rsvp_find_skip:       "I couldn't find myself — add my details manually",
    rsvp_find_searching:  'Searching…',
    rsvp_find_no_matches: "We couldn't find that name on our list — no problem at all.",
    rsvp_find_manual_btn: 'Enter my details manually',
    rsvp_find_retry:      'Or try a different spelling above.',
    rsvp_find_prompt:     'Is this you?',
    rsvp_find_none:       'None of these — add my details manually',
    recognition_not_you:        'Not you?',
    recognition_edit:           'View or change my response',
    recognition_rsvp:           'Receive my invitation',
    cal_both_note:              "Apple Calendar and the iCal file add both evenings at once — Friday's cocktail and Saturday's wedding.",
    cal_friday_note:            "Saturday is added. Friday's cocktail is a separate event:",
    cal_friday_btn:             "＋ Also add Friday's cocktail",
    recognition_greeting_responded: 'Hi {name}, you’re confirmed for {count}.',
    recognition_people_one:  '1 guest',
    recognition_people_many: '{n} guests',
    recognition_greeting_cleared:   'No problem — let’s find you on the guest list.',
    recognition_find:               'Find me on the list',
    recognition_greeting_pending:   'Hi {name} — welcome back, you haven’t RSVP’d yet.',
    rsvp_country:                'Country',
    rsvp_country_other:          'Please tell us which country',
    rsvp_allergies:              'Allergies or intolerances (optional)',
    rsvp_allergies_placeholder:  'e.g. nuts, gluten, vegetarian',
    songs_title:         'Build the playlist',
    songs_placeholder:   'Artist — Song title',
    songs_add:           'Add',
    songs_view:          'See the playlist so far',
    songs_thanks:        'Added to the playlist. Another one?',
    songs_duplicate:     'Already on the list — great minds.',
    songs_error:         'That did not go through. Please try again.',
    songs_close:         'Close',
    songs_modal_title:   'The playlist so far',
    songs_empty:         'No songs yet — be the first.',
    songs_loading:       'Loading…',
    songs_count:         '{count} songs so far',
  },

  fr: {
    nav_before:          'Avant le jour J',
    before_title:        'Avant le jour J',
    cal_lead:            "Samedi 26 juin 2027, en Provence. Notez la date dès maintenant.",
    cal_title:           'Gardez la date',
    btn_calendar:        'Ajouter à mon agenda',
    songs_lead:          "Nous constituons la playlist. Si vous souhaitez entendre un morceau en particulier, indiquez-le ici.",
    gate_date:           '26 juin 2027 · Crillon-le-Brave',
    gate_label:          "Entrez votre code d'invitation",
    gate_submit:         'Entrer',
    gate_error:          'Code incorrect. Veuillez réessayer.',
    nav_welcome:         'Bienvenue',
    nav_programme:       'Programme',
    nav_accommodation:   'Hébergement',
    nav_activities:      'Activités',
    nav_dresscode:       'Tenue',
    nav_weekend:         'Le week-end',
    nav_staying:         'Venir & loger',
    nav_gifts:           'Liste de mariage',
    gifts_title:         'Liste de mariage',
    gifts_intro:         "Votre prÃ©sence est l'essentiel, et rien ici n'est attendu. Si vous souhaitez marquer le jour par un geste, voici nos idÃ©es — il s'agit de participations, rien n'est Ã  apporter le jour J.",
    gifts_filter_cat:    'Catégorie',
    gifts_filter_budget: 'Budget',
    gifts_fam_maison:    'La maison',
    gifts_fam_table:     'La table',
    gifts_fam_linge:     'Linge & confort',
    gifts_fam_cuisine:   'Cuisine & bar',
    gifts_fam_experiences: 'Expériences',
    gifts_fam_livres:    'Livres & jeux',
    gifts_b100:          "Jusqu'à 100 €",
    gifts_b300:          'De 100 à 300 €',
    gifts_b1000:         'De 300 à 1000 €',
    gifts_bmax:          'Plus de 1000 €',
    gifts_loading:       'Chargement de la liste…',
    gifts_failed:        "La liste n'a pas pu se charger. Merci de réessayer dans un instant.",
    gifts_choose:        'Participer',
    gifts_free_btn:      'À la cagnotte',
    gifts_funded:        'Entièrement offert — merci',
    gifts_funded_btn:    'Déjà offert',
    gifts_of:            '{a} sur {b}',
    gifts_free_total:    '{sum} réunis à ce jour',
    gifts_eyebrow:       'Un cadeau',
    gifts_step_amount:   'Votre participation',
    gifts_amount_rest:   'Le montant restant ({a})',
    gifts_amount_free:   'Un autre montant',
    gifts_amount_label:  'Montant',
    gifts_step_you:      'Vous',
    gifts_name:          'Votre nom',
    gifts_email:         'Email',
    gifts_message:       'Un mot pour nous',
    gifts_step_pay:      "Comment l'envoyer",
    gifts_pay_transfer:  'Virement',
    gifts_pay_wero:      'Wero',
    gifts_pay_paypal:    'PayPal',
    gifts_pay_name:      'Bénéficiaire',
    gifts_pay_amount:    'Montant',
    gifts_pay_ref:       'Référence',
    gifts_pay_refnote:   "Merci d'indiquer {ref} en référence du virement — c'est ce qui nous permet de reconnaître votre cadeau.",
    gifts_declare_note:  "Nous vous envoyons ces informations et votre référence par email, afin que vous les ayez au moment du virement.",
    gifts_declare:       'Je participe',
    gifts_declaring:     'Un instant…',
    gifts_thanks:        'Grand merci.',
    gifts_thanks_body:   "Enregistré sous la référence {ref}. Les coordonnées bancaires et votre référence arrivent dans votre boîte mail.",
    gifts_err_amount:    "Merci d'indiquer un montant.",
    gifts_err_name:      'Merci de nous indiquer votre nom.',
    gifts_err_email:     "Merci de vérifier l'adresse email.",
    gifts_err_send:      "L'envoi n'a pas abouti. Merci de réessayer dans un instant.",
    nav_map:             'Carte',
    lang_icon_label:     'Changer de langue',
    lang_modal_title:    'Choisissez votre langue',
    welcome_subtitle:    'Nous nous réjouissons de célébrer notre mariage avec vous le',
    welcome_date:        '26 juin 2027',
    welcome_location:    'Crillon-le-Brave, Provence',
    btn_save:            'Retenir la date',
    btn_rsvp:            'Recevoir mon invitation',
    prog_title:          'Programme',
    prog_friday:         'Vendredi 25 juin',
    prog_fri_name:       'Soirée cocktail',
    prog_fri_location:   'Château Pesquié',
    prog_saturday:       'Samedi 26 juin',
    prog_ceremony_name:  'Cérémonie religieuse',
    prog_ceremony_location: 'À déterminer',
    prog_reception_time: 'Dès 19h00',
    prog_reception_name: 'Réception',
    prog_reception_location: 'Domaine des Pins',
    accom_title:         'Hébergement',
    accom_intro:         'Une sélection de logements près du lieu de réception, pour tous les goûts et tous les budgets.',
    tier_luxury:         'Luxe',
    tier_boutique:       'Boutique',
    tier_charming:       'Charmant',
    tier_comfortable:    'Confortable',
    accom_distance:      'Distance :',
    accom_onsite:        'Sur place',
    accom_note_crillon:  'La propriété Relais & Châteaux au cœur du village. Réservez directement pour les meilleurs tarifs.',
    accom_note_gordes:   'Hôtel de village perché avec vue panoramique sur le Luberon.',
    accom_note_baume:    'Maison d\'hôtes intime avec un beau jardin et une piscine.',
    accom_note_geraniums:'Hôtel familial au Barroux avec une belle vue sur la vallée.',
    accom_book:          'Réserver →',
    accom_footer:        'Les détails du service de navette seront communiqués plus proche de la date. Nous recommandons de coordonner les taxis en groupe.',
    filter_type:         'Type',
    filter_budget:       'Budget',
    filter_guests:       'Personnes',
    filter_all:          'Tous',
    filter_hotel:        'Hôtels',
    filter_rooms:        'À la chambre',
    filter_whole:        'Logement entier',
    filter_luxury:       'Luxe',
    filter_comfort:      'Confort',
    filter_simple:       'Simple',
    filter_no_results:   'Aucun hébergement ne correspond à vos filtres.',
    filter_crowd:        'Affluence',
    filter_nature:       'Nature',
    filter_heritage:     'Patrimoine',
    filter_wine:         'Vin',
    crowd_quiet:         'Tranquille',
    crowd_popular:       'Fréquenté',
    filter_audience:     'Pour qui',
    audience_everyone:   'Tout le monde',
    audience_young:      'Aventureux',
    activities_no_results: 'Aucune activité ne correspond à vos filtres.',
    tier_hotel:          'Hôtel',
    tier_guest_room:     "Chambre d'hôtes",
    tier_whole_home:     'Maison entière',
    tier_gite:           'Gîte',
    accom_guests:        'personnes',
    accom_up_to:         "jusqu'à",
    accom_rooms:         'chambres',
    note_crillon:        "Propriété Relais & Châteaux ultra haut de gamme au cœur du village. À quelques pas de la cérémonie.",
    note_maison_crillon: "Adultes uniquement. Hôtel boutique très raffiné. Pas d'enfants.",
    note_chateau_mazan:  "Grand hôtel de château. Logistique simplifiée pour les groupes de voyageurs.",
    note_becaras:        "La maison entière accueille dix personnes, et les propriétaires louent aussi des chambres d'hôtes avec petit-déjeuner — les deux formules sont possibles. Piscine, jardin et vue sur le Ventoux.",
    note_armajeva:       "Villa moderne, cadre calme. Parfait pour un petit groupe.",
    note_aube_ventoux:   "Spacieux avec piscine. Ambiance Provence classique.",
    note_gautier:        "Plusieurs unités, idéal pour répartir familles et groupes d'amis.",
    note_mas_stgens:     "Un mas du XVIIe siècle aux portes de Carpentras : trois maisons et trois appartements, 17 chambres en tout. La plus grande capacité de cette liste.",
    note_maison_divine:  "Une bastide au cœur du village de Villes-sur-Auzon, au pied du Ventoux. Huit chambres, une piscine en mosaïque et un jardin méditerranéen.",
    note_moulin:         "Plusieurs gîtes sur un même domaine : un grand groupe peut y rester ensemble. Quelques chambres d'hôtes aussi, si vous préférez n'en réserver qu'une.",
    note_chez_nico:      "Centre de Bédoin. Appartements regroupés, facile à coordonner.",
    note_dom_pierres:    "Capacité flexible avec piscine. Bon hôte, facile à coordonner.",
    note_mas_stjacques:  "L'option la plus proche du lieu de réception : une maison d'hôtes de cinq chambres au milieu des vignes, avec piscine. On réserve une chambre, pas la maison.",
    note_jas_ventoux:    "Un gîte d'une chambre avec spa privatif et vue sur le Ventoux, à quelques minutes du lieu de réception.",
    note_brin_bois:      "Un tout petit gîte écologique pour deux, avec sa terrasse et l'accès à la piscine. L'option la plus économique de cette liste.",
    note_sidoine:        "Quatre petits gîtes indépendants dans un parc de deux hectares avec piscine et jacuzzi. Chacun se loue séparément : plusieurs couples peuvent en prendre un chacun.",
    note_clos_marceau:   "Une chambre d'hôtes de cinq chambres bien notée, au centre de Bédoin, petit-déjeuner compris. On réserve une seule chambre.",
    accom_search_title:      'Recherchez et réservez directement',
    accom_search_intro:      'Le moyen le plus rapide de trouver un logement est de chercher directement sur :',
    accom_search_note:       "Il existe de nombreuses options d'hébergement, mais nous vous recommandons de réserver tôt : les disponibilités partent très vite à cette période. Les villages les plus proches sont Crillon-le-Brave et Bédoin ; Caromb, Mormoiron et Mazan, à quelques minutes de route, offrent d'autres options. La plupart des locations se réservent à la semaine en été, et de nombreux gîtes facturent le linge de maison en supplément — mieux vaut vérifier avant de réserver.",
    accom_suggestions_intro: 'Quelques suggestions de notre part pour vous aider à démarrer :',
    accom_stay_help:     "Deux mots utiles. Un gîte est une maison de vacances louée en entier — cuisine, chambres, tout — ce qui convient à une famille ou à quelques couples qui réservent ensemble. Une chambre d'hôtes se réserve à la chambre, petit-déjeuner compris. Chaque fiche ci-dessous le précise : « À la chambre » veut dire exactement cela — vous n'avez jamais à prendre une maison entière.",
    activities_title:    'Activités',
    activities_intro:    "Quelques-unes de nos façons préférées de profiter de la Provence, que vous arriviez en avance ou prolongiez votre séjour après les festivités.",
    activities_cat_nature:   'Randonnées & Vélo',
    activities_cat_heritage: 'Visites & Villages',
    activities_cat_wine:     'Domaines viticoles',
    act_ventoux_name:     'Mont Ventoux',
    act_ventoux_desc:     "Le mythique « Géant de Provence » — en voiture ou à vélo jusqu'au sommet pour une vue panoramique sur le Vaucluse.",
    act_abeilles_name:    'Col des Abeilles',
    act_abeilles_desc:    "Un col plus tranquille au cœur du pays de l'apiculture, prisé des cyclistes pour ses vues sur la crête du Ventoux.",
    act_accrobranche_name:'Ventoux Aventure (Accrobranche)',
    act_accrobranche_desc:'Parcours dans les arbres et tyroliennes en pleine forêt de pins — idéal en famille.',
    act_dentelles_name:   'Dentelles de Montmirail',
    act_dentelles_desc:   'Crêtes calcaires escarpées, sentiers de randonnée et vues dégagées sur les vignes en contrebas.',
    act_barroux_name:     'Château du Barroux',
    act_barroux_desc:     'Une forteresse médiévale restaurée dominant la plaine, à quelques minutes de Crillon-le-Brave.',
    act_senanque_name:    'Abbaye de Sénanque',
    act_senanque_desc:    'La célèbre abbaye cistercienne nichée parmi les champs de lavande, près de Gordes.',
    act_orange_name:      "Théâtre Antique d'Orange",
    act_orange_desc:      'Un théâtre romain remarquablement conservé, classé au patrimoine mondial de l\'UNESCO.',
    act_arles_name:       'Arles',
    act_arles_desc:       'Arènes et amphithéâtre romains, dans la ville qui a inspiré Van Gogh.',
    act_gordes_name:      'Gordes',
    act_gordes_desc:      "L'un des plus beaux villages perchés de France, tout en pierres dorées et vues sur la vallée.",
    act_roussillon_name:  'Roussillon et le Sentier des Ocres',
    act_roussillon_desc:  "Un sentier de randonnée à travers des falaises d'ocre rouge éclatant.",
    act_fontaine_name:    'Fontaine-de-Vaucluse',
    act_fontaine_desc:    'La source de la Sorgue, au cœur d\'un village ombragé au bord de l\'eau.',
    act_vaison_name:      'Vaison-la-Romaine',
    act_vaison_desc:      'Des ruines romaines bien conservées et un marché du mardi très animé.',
    act_pesquie_name:     'Château Pesquié',
    act_pesquie_desc:     'Un domaine familial de l\'appellation Ventoux, réputé pour ses vins rouges élégants.',
    act_chateauneuf_name: 'Châteauneuf-du-Pape',
    act_chateauneuf_desc: "L'appellation la plus célèbre de la vallée du Rhône, avec des dégustations dans tout le village.",
    act_beaumes_name:     'Beaumes-de-Venise',
    act_beaumes_desc:     'Le fief du célèbre muscat doux de la région.',
    act_gigondas_name:    'Gigondas',
    act_gigondas_desc:    'Un village viticole de carte postale, au pied des Dentelles.',
    act_islesorgue_name:  "L'Isle-sur-la-Sorgue",
    act_islesorgue_desc:  'Marchés d\'antiquaires et balades en canoë sur la Sorgue — célèbre pour son marché du dimanche.',
    act_ventoux_distance:      '~30 min en voiture',
    act_abeilles_distance:     '~35 min en voiture',
    act_accrobranche_distance: '~15 min en voiture',
    act_dentelles_distance:    '~30 min en voiture',
    act_barroux_distance:      '~5 min en voiture',
    act_senanque_distance:     '~45 min en voiture',
    act_orange_distance:       '~35 min en voiture',
    act_arles_distance:        '~1h15 en voiture',
    act_gordes_distance:       '~35 min en voiture',
    act_roussillon_distance:   '~45 min en voiture',
    act_fontaine_distance:     '~40 min en voiture',
    act_vaison_distance:       '~30 min en voiture',
    act_pesquie_distance:      '~10 min en voiture',
    act_chateauneuf_distance:  '~40 min en voiture',
    act_beaumes_distance:      '~20 min en voiture',
    act_gigondas_distance:     '~25 min en voiture',
    act_islesorgue_distance:   '~35 min en voiture',
    activities_map_note:  "Un aperçu approximatif des distances depuis le domaine — sans échelle précise.",
    dress_title:         'Code vestimentaire',
    dress_women:         'Pour les femmes',
    dress_men:           'Pour les hommes',
    dress_fri_label:     'Vendredi 25 juin · Soirée cocktail',
    dress_fri_headline:  'Chic estival',
    dress_fri_w:         "Une robe d'été ou un ensemble élégant.",
    dress_fri_m:         'Lin ou chino avec une chemise. Veste facultative, cravate non nécessaire.',
    dress_sat_label:     'Samedi 26 juin · Cérémonie & Réception',
    dress_sat_headline:  'Tenue de soirée',
    dress_sat_w:         'Robe de soirée, robe de cocktail ou ensemble élégant.',
    dress_sat_wnote:     "La réception après l'église se déroule en extérieur, sur l'herbe — des talons compensés ou blocs sont recommandés.",
    dress_sat_m:         'Costume-cravate.',
    map_title:           'Accès',
    map_gmaps:           'Ouvrir dans Google Maps',
    map_abroad_title:    "De l'étranger",
    map_option1_label:   'Option n°1',
    map_option1_step1:   'Atterrissez à Paris — Charles de Gaulle (CDG) ou Orly (ORY).',
    map_option1_step2:   "Prenez le TGV jusqu'à AVIGNON TGV.",
    map_option1_cdg:     "Depuis CDG, des TGV partent directement de l'aéroport.",
    map_option1_orly:    "Depuis Orly, la ligne 14 du métro rejoint la Gare de Lyon en 25 minutes environ, sans changement, et les TGV partent de là (2h40).",
    map_option1_step3:   "Réservez une voiture à AVIGNON TGV (Sixt, Avis, Europcar — l'offre ne manque pas). C'est le meilleur moyen d'explorer la région.",
    map_option1_step4:   "Crillon-le-Brave se trouve à 40 minutes de route d'AVIGNON TGV.",
    map_option2_label:   'Option n°2',
    map_option2_step1:   'Atterrissez à Marseille, à l\'aéroport de Marseille Provence (MRS).',
    map_option2_step2:   "Réservez une voiture à l'aéroport. Crillon-le-Brave se trouve à 1h20 de route.",
    map_paris_title:     'Depuis Paris',
    map_paris_note:      "Nous ne recommandons pas de faire tout le trajet en voiture — il faut compter 6 à 8h de route, et avec le week-end prolongé, les embouteillages risquent d'allonger encore le trajet. Prenez plutôt le train depuis la Gare de Lyon jusqu'à AVIGNON TGV (2h40), puis réservez une voiture pour la durée de votre séjour sur place.",
    map_avignon_warning: "Important : choisissez AVIGNON TGV — pas Avignon Centre. Cette gare est difficile d'accès et mal desservie en voiture.",
    footer_date:         '26 juin 2027 · Crillon-le-Brave, Provence',
    modal_eyebrow:       'Retenir la date',
    modal_when:          '26 juin 2027 · Crillon-le-Brave',
    modal_prompt:        'Choisissez votre application de calendrier :',
    rsvp_eyebrow:        'RSVP',
    rsvp_contact_label:  'Personne de contact',
    rsvp_email:          'Adresse email',
    rsvp_phone:          'Numéro de téléphone',
    rsvp_lastname:       'Nom de famille',
    rsvp_firstnames:     'Prénom(s)',
    rsvp_address:        'Adresse postale',
    rsvp_guests_label:   'Invités',
    rsvp_guest:          'Invité',
    rsvp_firstname:      'Prénom',
    rsvp_relationship:              'Relation (facultatif)',
    rsvp_relationship_placeholder:  'ex. conjoint(e), frère/sœur, accompagnant(e)',
    rsvp_attendance:     'Samedi — cérémonie & réception',
    rsvp_attendance_hint: '26 juin · Crillon-le-Brave',
    rsvp_yes:            'Avec joie, je serai présent(e)',
    rsvp_maybe:          "J'espère pouvoir participer",
    rsvp_no:             'Je ne pourrai malheureusement pas être présent(e)',
    rsvp_friday:         'Soirée cocktail du vendredi',
    rsvp_friday_hint:    '25 juin · Château Pesquié',
    rsvp_friday_yes:     'Oui, je serai là',
    rsvp_friday_no:      'Non, je viendrai seulement le samedi',
    rsvp_err_friday:     'Merci d’indiquer si vous venez le vendredi',
    rsvp_guests_note:    "Il s'agit des personnes invitées avec vous — merci de les ajouter ici, afin que nous puissions écrire à chacune d'elles.",
    rsvp_add:            '+ Ajouter une personne invitée avec vous',
    rsvp_remove:         'Supprimer',
    rsvp_submit:         'Confirmer le RSVP',
    rsvp_update:         'Mettre à jour le RSVP',
    rsvp_err_required:   'Ce champ est obligatoire',
    rsvp_err_email:      'Veuillez entrer une adresse email valide',
    rsvp_err_attendance: 'Veuillez sélectionner une option de présence',
    rsvp_thanks:         'Grand merci.',
    rsvp_edit_again:     'Modifier ma réponse',
    rsvp_success_note:   'Une confirmation a été envoyée à votre adresse email.',
    rsvp_find_note:      "Pour commencer, essayons de vous retrouver dans notre liste d'invités.",
    rsvp_find_placeholder: 'Votre nom',
    rsvp_find_btn:        'Me trouver',
    rsvp_find_skip:       "Je ne me trouve pas — ajouter mes informations manuellement",
    rsvp_find_searching:  'Recherche…',
    rsvp_find_no_matches: "Nous n'avons pas trouvé ce nom dans notre liste — aucun souci.",
    rsvp_find_manual_btn: 'Saisir mes informations manuellement',
    rsvp_find_retry:      'Ou essayez une autre orthographe ci-dessus.',
    rsvp_find_prompt:     "Est-ce vous ?",
    rsvp_find_none:       'Aucun de ces choix — ajouter mes informations manuellement',
    recognition_not_you:        "Ce n'est pas vous ?",
    recognition_edit:           'Voir ou modifier ma réponse',
    recognition_rsvp:           'Recevoir mon invitation',
    cal_both_note:              "Apple Calendar et le fichier iCal ajoutent les deux soirées d'un coup — le cocktail du vendredi et le mariage du samedi.",
    cal_friday_note:            'Le samedi est ajouté. Le cocktail du vendredi est un événement distinct :',
    cal_friday_btn:             '＋ Ajouter aussi le cocktail du vendredi',
    recognition_greeting_responded: 'Bonjour {name}, ta présence est confirmée pour {count}.',
    recognition_people_one:  '1 personne',
    recognition_people_many: '{n} personnes',
    recognition_greeting_cleared:   'Pas de souci — retrouvons-vous sur la liste des invités.',
    recognition_find:               'Me trouver sur la liste',
    recognition_greeting_pending:   "Bonjour {name} — heureux de vous revoir, vous n'avez pas encore répondu.",
    rsvp_country:                'Pays',
    rsvp_country_other:          'Indiquez votre pays',
    rsvp_allergies:              'Allergies ou intolérances (facultatif)',
    rsvp_allergies_placeholder:  'ex. fruits à coque, gluten, végétarien',
    songs_title:         'Composez la playlist',
    songs_placeholder:   'Artiste — Titre',
    songs_add:           'Ajouter',
    songs_view:          'Voir la playlist',
    songs_thanks:        'Ajouté à la playlist. Un autre ?',
    songs_duplicate:     'Déjà dans la liste — les grands esprits se rencontrent.',
    songs_error:         "Ça n'a pas fonctionné. Veuillez réessayer.",
    songs_close:         'Fermer',
    songs_modal_title:   'La playlist jusqu’ici',
    songs_empty:         'Aucune chanson pour l’instant — soyez le premier.',
    songs_loading:       'Chargement…',
    songs_count:         '{count} chansons pour l’instant',
  },

  de: {
    nav_before:          'Vor dem Tag',
    before_title:        'Vor dem Tag',
    cal_lead:            'Samstag, 26. Juni 2027, in der Provence. Gleich eintragen!',
    cal_title:           'Den Tag merken',
    btn_calendar:        'Zum Kalender hinzufügen',
    songs_lead:          'Wir stellen die Playlist zusammen. Gibt es ein Lied, das nicht fehlen darf?',
    gate_date:           '26. Juni 2027 · Crillon-le-Brave',
    gate_label:          'Gebt euren Einladungscode ein',
    gate_submit:         'Weiter',
    gate_error:          'Falscher Code. Bitte versucht es noch einmal.',
    nav_welcome:         'Willkommen',
    nav_programme:       'Programm',
    nav_accommodation:   'Unterkunft',
    nav_activities:      'Aktivitäten',
    nav_dresscode:       'Kleidung',
    nav_weekend:         'Das Wochenende',
    nav_staying:         'Anreise & Unterkunft',
    nav_gifts:           'Hochzeitsliste',
    gifts_title:         'Hochzeitsliste',
    gifts_intro:         'Eure Anwesenheit ist das Wichtigste, und nichts davon wird erwartet. Wer den Tag mit einer Kleinigkeit begleiten mÃ¶chte, findet hier unsere Ideen — es geht um BeitrÃ¤ge dazu, mitzubringen ist nichts.',
    gifts_filter_cat:    'Kategorie',
    gifts_filter_budget: 'Budget',
    gifts_fam_maison:    'Das Haus',
    gifts_fam_table:     'Der Tisch',
    gifts_fam_linge:     'Wäsche & Komfort',
    gifts_fam_cuisine:   'Küche & Bar',
    gifts_fam_experiences: 'Erlebnisse',
    gifts_fam_livres:    'Bücher & Spiele',
    gifts_b100:          'Bis 100 €',
    gifts_b300:          '100 bis 300 €',
    gifts_b1000:         '300 bis 1000 €',
    gifts_bmax:          'Über 1000 €',
    gifts_loading:       'Die Liste wird geladen…',
    gifts_failed:        'Die Liste ließ sich gerade nicht laden. Bitte versucht es gleich noch einmal.',
    gifts_choose:        'Daran beteiligen',
    gifts_free_btn:      'Freier Beitrag',
    gifts_funded:        'Vollständig erfüllt — danke',
    gifts_funded_btn:    'Bereits erfüllt',
    gifts_of:            '{a} von {b}',
    gifts_free_total:    'Bisher {sum} zusammengekommen',
    gifts_eyebrow:       'Ein Geschenk',
    gifts_step_amount:   'Euer Beitrag',
    gifts_amount_rest:   'Der Restbetrag ({a})',
    gifts_amount_free:   'Ein anderer Betrag',
    gifts_amount_label:  'Betrag',
    gifts_step_you:      'Ihr',
    gifts_name:          'Euer Name',
    gifts_email:         'E-Mail',
    gifts_message:       'Ein paar Worte für uns',
    gifts_step_pay:      'Wie ihr es sendet',
    gifts_pay_transfer:  'Überweisung',
    gifts_pay_wero:      'Wero',
    gifts_pay_paypal:    'PayPal',
    gifts_pay_name:      'Empfänger',
    gifts_pay_amount:    'Betrag',
    gifts_pay_ref:       'Verwendungszweck',
    gifts_pay_refnote:   'Bitte gebt {ref} als Verwendungszweck an — daran erkennen wir euer Geschenk.',
    gifts_declare_note:  'Wir senden dir diese Angaben und deine Referenz per E-Mail, damit du sie bei der Überweisung zur Hand hast.',
    gifts_declare:       'Ich beteilige mich',
    gifts_declaring:     'Einen Moment…',
    gifts_thanks:        'Vielen Dank.',
    gifts_thanks_body:   'Unter {ref} erfasst. Die Bankverbindung und deine Referenz sind unterwegs in dein Postfach.',
    gifts_err_amount:    'Bitte gebt einen Betrag an.',
    gifts_err_name:      'Bitte nennt uns euren Namen.',
    gifts_err_email:     'Bitte prüft die E-Mail-Adresse.',
    gifts_err_send:      'Das hat nicht geklappt. Bitte versucht es gleich noch einmal.',
    nav_map:             'Karte',
    lang_icon_label:     'Sprache ändern',
    lang_modal_title:    'Wählt eure Sprache',
    welcome_subtitle:    'Wir freuen uns, unsere Hochzeit mit euch zu feiern am',
    welcome_date:        '26. Juni 2027',
    welcome_location:    'Crillon-le-Brave, Provence',
    btn_save:            'Datum speichern',
    btn_rsvp:            'Einladung erhalten',
    prog_title:          'Programm',
    prog_friday:         'Freitag, 25. Juni',
    prog_fri_name:       'Cocktailabend',
    prog_fri_location:   'Château Pesquié',
    prog_saturday:       'Samstag, 26. Juni',
    prog_ceremony_name:  'Kirchliche Trauung',
    prog_ceremony_location: 'Wird noch bekannt gegeben',
    prog_reception_time: 'Ab 19:00 Uhr',
    prog_reception_name: 'Empfang',
    prog_reception_location: 'Domaine des Pins',
    accom_title:         'Unterkunft',
    accom_intro:         'Eine Auswahl an Unterkünften in der Nähe des Veranstaltungsorts, für jeden Geschmack und jedes Budget.',
    tier_luxury:         'Luxus',
    tier_boutique:       'Boutique',
    tier_charming:       'Charmant',
    tier_comfortable:    'Komfortabel',
    accom_distance:      'Entfernung:',
    accom_onsite:        'Vor Ort',
    accom_note_crillon:  'Das Relais & Châteaux Hotel im Herzen des Dorfes. Direkt buchen für die besten Preise.',
    accom_note_gordes:   'Hoch gelegenes Dorfhotel mit Panoramablick über den Luberon.',
    accom_note_baume:    'Intimes Gästehaus mit schönem Garten und Pool.',
    accom_note_geraniums:'Familienhotel in Le Barroux mit schönem Blick ins Tal.',
    accom_book:          'Jetzt buchen →',
    accom_footer:        'Details zum Shuttleservice folgen näher am Datum. Wir empfehlen, Transfers als Gruppe zu koordinieren.',
    filter_type:         'Art',
    filter_budget:       'Budget',
    filter_guests:       'Personen',
    filter_all:          'Alle',
    filter_hotel:        'Hotels',
    filter_rooms:        'Einzelzimmer',
    filter_whole:        'Ganze Unterkunft',
    filter_luxury:       'Luxus',
    filter_comfort:      'Komfort',
    filter_simple:       'Einfach',
    filter_no_results:   'Keine Unterkunft entspricht euren Filtern.',
    filter_crowd:        'Andrang',
    filter_nature:       'Natur',
    filter_heritage:     'Kultur',
    filter_wine:         'Wein',
    crowd_quiet:         'Ruhig',
    crowd_popular:       'Beliebt',
    filter_audience:     'Für wen',
    audience_everyone:   'Jeder',
    audience_young:      'Abenteuerlustig',
    activities_no_results: 'Keine Aktivität entspricht euren Filtern.',
    tier_hotel:          'Hotelzimmer',
    tier_guest_room:     'Gästezimmer',
    tier_whole_home:     'Ganzes Haus',
    tier_gite:           'Gîte',
    accom_guests:        'Personen',
    accom_up_to:         'bis zu',
    accom_rooms:         'Zimmer',
    note_crillon:        'Ultra exklusives Relais & Châteaux im Herzen des Dorfes. Zu Fuß zur Zeremonie.',
    note_maison_crillon: 'Nur für Erwachsene. Boutique-Hotel, sehr raffiniert. Keine Kinder.',
    note_chateau_mazan:  'Großes Schlosshotel. Einfachste Logistik für Gäste in größeren Gruppen.',
    note_becaras:        'Das ganze Haus bietet Platz für zehn Personen, und die Gastgeber vermieten auch einzelne Gästezimmer mit Frühstück — beides ist möglich. Pool, Garten und Blick auf den Ventoux.',
    note_armajeva:       'Moderne Villa, ruhige Lage. Ideal für eine kleine Gruppe.',
    note_aube_ventoux:   'Geräumig mit Pool. Klassisches Provence-Feeling.',
    note_gautier:        'Mehrere Einheiten, ideal für Familien oder Freundesgruppen.',
    note_mas_stgens:     'Ein Mas aus dem 17. Jahrhundert vor den Toren von Carpentras: drei Häuser und drei Wohnungen, insgesamt 17 Schlafzimmer. Die größte Unterkunft dieser Liste.',
    note_maison_divine:  'Eine Bastide im Dorf Villes-sur-Auzon, am Fuße des Ventoux. Acht Schlafzimmer, ein Mosaikpool und ein mediterraner Garten.',
    note_moulin:         'Mehrere Gîtes auf einem Anwesen, sodass eine große Gruppe zusammen bleiben kann — und einige Gästezimmer, falls ihr lieber nur eines bucht.',
    note_chez_nico:      'Zentral in Bédoin. Zusammenliegende Apartments, leicht zu koordinieren.',
    note_dom_pierres:    'Flexible Kapazität mit Pool. Gastfreundlicher Vermieter, leicht zu koordinieren.',
    note_mas_stjacques:  'Die nächstgelegene Option zur Feier: ein Gästehaus mit fünf Zimmern inmitten der Weinberge, mit Pool. Hier bucht ihr ein Zimmer, nicht das Haus.',
    note_jas_ventoux:    'Ein Gîte mit einem Schlafzimmer, privatem Whirlpool und Blick auf den Ventoux, wenige Minuten von der Feier entfernt.',
    note_brin_bois:      'Ein winziger, ökologisch gebauter Gîte für zwei, mit eigener Terrasse und Poolnutzung. Die günstigste Unterkunft dieser Liste.',
    note_sidoine:        'Vier separate kleine Gîtes in einem zwei Hektar großen Park mit Pool und Whirlpool. Jeder wird einzeln vermietet, sodass mehrere Paare je einen nehmen können.',
    note_clos_marceau:   'Ein gut bewertetes Gästehaus mit fünf Zimmern im Zentrum von Bédoin, Frühstück inklusive. Hier bucht ihr ein einzelnes Zimmer.',
    accom_search_title:      'Direkt suchen & buchen',
    accom_search_intro:      'Der schnellste Weg, eine Unterkunft zu finden, ist die direkte Suche auf:',
    accom_search_note:       'In der Umgebung gibt es viele Unterkunftsmöglichkeiten, aber wir empfehlen eine frühzeitige Buchung — zu dieser Jahreszeit sind sie schnell ausgebucht. Die nächstgelegenen Dörfer sind Crillon-le-Brave und Bédoin; Caromb, Mormoiron und Mazan liegen wenige Minuten entfernt und bieten weitere Optionen. Die meisten Unterkünfte werden im Sommer wochenweise vermietet, und viele Gîtes berechnen Bettwäsche extra — am besten vor der Buchung nachfragen.',
    accom_suggestions_intro: 'Ein paar Vorschläge von uns, um euch den Einstieg zu erleichtern:',
    accom_stay_help:     'Zwei nützliche Begriffe. Ein Gîte ist ein Ferienhaus, das komplett gemietet wird — mit Küche und Schlafzimmern — ideal für eine Familie oder ein paar Paare, die zusammen buchen. Eine Chambre d’hôtes ist eine Pension, in der ihr ein einzelnes Zimmer bucht, Frühstück inklusive. Jede Karte unten sagt, was es ist: „Einzelzimmer“ heißt genau das — ihr müsst nie ein ganzes Haus nehmen.',
    activities_title:    'Aktivitäten',
    activities_intro:    'Ein paar unserer liebsten Möglichkeiten, die Provence zu genießen — ob ihr früher anreist oder nach den Feierlichkeiten noch bleibt.',
    activities_cat_nature:   'Wandern & Rad',
    activities_cat_heritage: 'Ausflüge & Dörfer',
    activities_cat_wine:     'Weingüter',
    act_ventoux_name:     'Mont Ventoux',
    act_ventoux_desc:     'Der legendäre „Riese der Provence" — mit dem Auto oder dem Rad bis zum Gipfel für einen Panoramablick über das Vaucluse.',
    act_abeilles_name:    'Col des Abeilles',
    act_abeilles_desc:    'Ein ruhigerer Pass mitten im Land der Imker, bei Radfahrern beliebt für den Blick auf den Ventoux-Kamm.',
    act_accrobranche_name:'Ventoux Aventure (Seilrutschen)',
    act_accrobranche_desc:'Kletterparcours und Seilrutschen im Pinienwald — ein Vergnügen für die ganze Familie.',
    act_dentelles_name:   'Dentelles de Montmirail',
    act_dentelles_desc:   'Zerklüftete Kalksteinkämme mit Wanderwegen und weiten Blicken über die Weinberge.',
    act_barroux_name:     'Château du Barroux',
    act_barroux_desc:     'Eine restaurierte mittelalterliche Festung mit Blick über die Ebene, nur wenige Minuten von Crillon-le-Brave entfernt.',
    act_senanque_name:    'Abbaye de Sénanque',
    act_senanque_desc:    'Die berühmte Zisterzienserabtei inmitten von Lavendelfeldern, nahe Gordes.',
    act_orange_name:      "Théâtre Antique d'Orange",
    act_orange_desc:      'Ein bemerkenswert gut erhaltenes römisches Theater und UNESCO-Weltkulturerbe.',
    act_arles_name:       'Arles',
    act_arles_desc:       'Römische Arena und Amphitheater, in der Stadt, die Van Gogh inspirierte.',
    act_gordes_name:      'Gordes',
    act_gordes_desc:      'Eines der schönsten Bergdörfer Frankreichs, ganz aus honigfarbenem Stein mit Blick ins Tal.',
    act_roussillon_name:  'Roussillon und der Sentier des Ocres',
    act_roussillon_desc:  'Ein Wanderweg durch leuchtend rote Ockerfelsen.',
    act_fontaine_name:    'Fontaine-de-Vaucluse',
    act_fontaine_desc:    'Die Quelle der Sorgue, in einem schattigen Dorf am Fluss.',
    act_vaison_name:      'Vaison-la-Romaine',
    act_vaison_desc:      'Gut erhaltene römische Ruinen und ein lebhafter Dienstagsmarkt.',
    act_pesquie_name:     'Château Pesquié',
    act_pesquie_desc:     'Ein Familienweingut in der Appellation Ventoux, bekannt für elegante Rotweine.',
    act_chateauneuf_name: 'Châteauneuf-du-Pape',
    act_chateauneuf_desc: 'Die berühmteste Appellation des Rhônetals, mit Weinproben im ganzen Dorf.',
    act_beaumes_name:     'Beaumes-de-Venise',
    act_beaumes_desc:     'Die Heimat des berühmten süßen Muskatweins der Region.',
    act_gigondas_name:    'Gigondas',
    act_gigondas_desc:    'Ein bilderbuchhaftes Weindorf am Fuß der Dentelles.',
    act_islesorgue_name:  "L'Isle-sur-la-Sorgue",
    act_islesorgue_desc:  'Antiquitätenmärkte und Kanufahrten auf der Sorgue — berühmt für seinen Sonntagsmarkt.',
    act_ventoux_distance:      '~30 Min. mit dem Auto',
    act_abeilles_distance:     '~35 Min. mit dem Auto',
    act_accrobranche_distance: '~15 Min. mit dem Auto',
    act_dentelles_distance:    '~30 Min. mit dem Auto',
    act_barroux_distance:      '~5 Min. mit dem Auto',
    act_senanque_distance:     '~45 Min. mit dem Auto',
    act_orange_distance:       '~35 Min. mit dem Auto',
    act_arles_distance:        '~1h15 mit dem Auto',
    act_gordes_distance:       '~35 Min. mit dem Auto',
    act_roussillon_distance:   '~45 Min. mit dem Auto',
    act_fontaine_distance:     '~40 Min. mit dem Auto',
    act_vaison_distance:       '~30 Min. mit dem Auto',
    act_pesquie_distance:      '~10 Min. mit dem Auto',
    act_chateauneuf_distance:  '~40 Min. mit dem Auto',
    act_beaumes_distance:      '~20 Min. mit dem Auto',
    act_gigondas_distance:     '~25 Min. mit dem Auto',
    act_islesorgue_distance:   '~35 Min. mit dem Auto',
    activities_map_note:  'Eine ungefähre Orientierung zu den Entfernungen ab dem Anwesen — nicht maßstabsgetreu.',
    dress_title:         'Dresscode',
    dress_women:         'Für Damen',
    dress_men:           'Für Herren',
    dress_fri_label:     'Freitag, 25. Juni · Cocktailabend',
    dress_fri_headline:  'Sommerlich schick',
    dress_fri_w:         'Ein Sommerkleid oder ein elegantes Ensemble.',
    dress_fri_m:         'Leinen oder Chino mit Hemd. Sakko optional, Krawatte nicht nötig.',
    dress_sat_label:     'Samstag, 26. Juni · Trauung & Empfang',
    dress_sat_headline:  'Abendgarderobe',
    dress_sat_w:         'Abendkleid, Cocktailkleid oder elegantes Ensemble.',
    dress_sat_wnote:     'Der Empfang nach der Kirche findet draußen auf Rasen statt — Keil- oder Blockabsätze werden empfohlen.',
    dress_sat_m:         'Ein Anzug mit Krawatte.',
    map_title:           'Anreise',
    map_gmaps:           'In Google Maps öffnen',
    map_abroad_title:    'Aus dem Ausland anreisen',
    map_option1_label:   'Option 1',
    map_option1_step1:   'Landet in Paris — Charles de Gaulle (CDG) oder Orly (ORY).',
    map_option1_step2:   'Nehmt den TGV nach AVIGNON TGV.',
    map_option1_cdg:     'Von CDG fahren TGV direkt vom Flughafen ab.',
    map_option1_orly:    'Von Orly bringt euch die Métro-Linie 14 in etwa 25 Minuten ohne Umstieg zum Gare de Lyon, und von dort fahren die TGV (2 Std. 40 Min.).',
    map_option1_step3:   'Mietet ein Auto direkt am Bahnhof AVIGNON TGV (Sixt, Avis, Europcar — die Auswahl ist groß). Das ist die beste Art, die Region zu erkunden.',
    map_option1_step4:   'Crillon-le-Brave liegt eine 40-minütige Autofahrt von AVIGNON TGV entfernt.',
    map_option2_label:   'Option 2',
    map_option2_step1:   'Landet in Marseille am Flughafen Marseille Provence (MRS).',
    map_option2_step2:   'Mietet ein Auto direkt am Flughafen. Crillon-le-Brave liegt eine 1 Std. 20 Min. entfernte Autofahrt entfernt.',
    map_paris_title:     'Anreise ab Paris',
    map_paris_note:      'Wir empfehlen nicht, die gesamte Strecke mit dem Auto zu fahren — das dauert 6 bis 8 Stunden, und durch das lange Wochenende ist mit zusätzlichem Stau zu rechnen. Nehmt stattdessen den Zug vom Gare de Lyon nach AVIGNON TGV (2 Std. 40 Min.) und mietet anschließend ein Auto für euren Aufenthalt vor Ort.',
    map_avignon_warning: 'Wichtig: Wählt AVIGNON TGV — nicht Avignon Centre. Dieser Bahnhof ist schwer zu erreichen und mit dem Auto schlecht zu navigieren.',
    footer_date:         '26. Juni 2027 · Crillon-le-Brave, Provence',
    modal_eyebrow:       'Datum speichern',
    modal_when:          '26. Juni 2027 · Crillon-le-Brave',
    modal_prompt:        'Wählt eure Kalenderanwendung:',
    rsvp_eyebrow:        'RSVP',
    rsvp_contact_label:  'Kontaktperson',
    rsvp_email:          'E-Mail-Adresse',
    rsvp_phone:          'Telefonnummer',
    rsvp_lastname:       'Nachname',
    rsvp_firstnames:     'Vorname(n)',
    rsvp_address:        'Postanschrift',
    rsvp_guests_label:   'Gäste',
    rsvp_guest:          'Gast',
    rsvp_firstname:      'Vorname',
    rsvp_relationship:              'Beziehung (optional)',
    rsvp_relationship_placeholder:  'z. B. Ehepartner/in, Geschwister, Begleitung',
    rsvp_attendance:     'Samstag — Trauung & Empfang',
    rsvp_attendance_hint: '26. Juni · Crillon-le-Brave',
    rsvp_yes:            'Mit Freude, ich werde dabei sein',
    rsvp_maybe:          'Ich hoffe, teilnehmen zu können',
    rsvp_no:             'Leider werde ich nicht teilnehmen können',
    rsvp_friday:         'Cocktailabend am Freitag',
    rsvp_friday_hint:    '25. Juni · Château Pesquié',
    rsvp_friday_yes:     'Ja, ich bin dabei',
    rsvp_friday_no:      'Nein, ich komme nur am Samstag',
    rsvp_err_friday:     'Bitte gebt an, ob ihr am Freitag kommt',
    rsvp_guests_note:    'Hier geht es um die Personen, die mit euch eingeladen sind — tragt sie bitte einzeln ein, damit wir jede von ihnen persönlich anschreiben können.',
    rsvp_add:            '+ Eine mit euch eingeladene Person hinzufügen',
    rsvp_remove:         'Entfernen',
    rsvp_submit:         'RSVP bestätigen',
    rsvp_update:         'RSVP aktualisieren',
    rsvp_err_required:   'Dieses Feld ist erforderlich',
    rsvp_err_email:      'Bitte gebt eine gültige E-Mail-Adresse ein',
    rsvp_err_attendance: 'Bitte wählt eine Teilnahme-Option',
    rsvp_thanks:         'Vielen Dank.',
    rsvp_edit_again:     'Meine Antwort ändern',
    rsvp_success_note:   'Eine Bestätigung wurde an eure E-Mail-Adresse gesendet.',
    rsvp_find_note:      'Schauen wir zuerst, ob du auf unserer Gästeliste stehst.',
    rsvp_find_placeholder: 'Dein Name',
    rsvp_find_btn:        'Mich finden',
    rsvp_find_skip:       'Ich wurde nicht gefunden — Angaben manuell hinzufügen',
    rsvp_find_searching:  'Suche…',
    rsvp_find_no_matches: 'Wir haben diesen Namen nicht in unserer Liste gefunden — kein Problem.',
    rsvp_find_manual_btn: 'Meine Angaben manuell eingeben',
    rsvp_find_retry:      'Oder probiere oben eine andere Schreibweise.',
    rsvp_find_prompt:     'Bist du das?',
    rsvp_find_none:       'Keine davon — Angaben manuell hinzufügen',
    recognition_not_you:        'Nicht du?',
    recognition_edit:           'Antwort ansehen oder ändern',
    recognition_rsvp:           'Meine Einladung erhalten',
    cal_both_note:              'Apple Calendar und die iCal-Datei fügen beide Abende auf einmal hinzu — den Cocktail am Freitag und die Hochzeit am Samstag.',
    cal_friday_note:            'Samstag ist eingetragen. Der Cocktail am Freitag ist ein eigener Termin:',
    cal_friday_btn:             '＋ Cocktail am Freitag ebenfalls hinzufügen',
    recognition_greeting_responded: 'Hallo {name}, du bist für {count} bestätigt.',
    recognition_people_one:  '1 Person',
    recognition_people_many: '{n} Personen',
    recognition_greeting_cleared:   'Kein Problem — finden wir dich auf der Gästeliste.',
    recognition_find:               'Mich auf der Liste finden',
    recognition_greeting_pending:   'Hallo {name} — willkommen zurück, du hast noch nicht geantwortet.',
    rsvp_country:                'Land',
    rsvp_country_other:          'Bitte nennt euer Land',
    rsvp_allergies:              'Allergien oder Unverträglichkeiten (optional)',
    rsvp_allergies_placeholder:  'z. B. Nüsse, Gluten, vegetarisch',
    songs_title:         'Die Playlist füllen',
    songs_placeholder:   'Interpret — Titel',
    songs_add:           'Hinzufügen',
    songs_view:          'Playlist ansehen',
    songs_thanks:        'Zur Playlist hinzugefügt. Noch ein Lied?',
    songs_duplicate:     'Steht schon auf der Liste — guter Geschmack.',
    songs_error:         'Das hat nicht geklappt. Bitte noch einmal versuchen.',
    songs_close:         'Schließen',
    songs_modal_title:   'Die Playlist bisher',
    songs_empty:         'Noch keine Lieder — macht den Anfang.',
    songs_loading:       'Wird geladen…',
    songs_count:         '{count} Lieder bisher',
  },
};

// ── Countries ────────────────────────────────────
// Kept as a data table rather than i18n keys: the guest picks in their own
// language, but `value` is what reaches the sheet, so "Deutschland" and
// "Germany" both land as `Germany` and the column stays sortable.
// '' is the unselected placeholder and 'Other' reveals a free-text box.
const COUNTRIES = [
  { value: '',               en: 'Select…',           fr: 'Choisissez…',        de: 'Bitte wählen…' },
  { value: 'France',         en: 'France',            fr: 'France',             de: 'Frankreich' },
  { value: 'Germany',        en: 'Germany',           fr: 'Allemagne',          de: 'Deutschland' },
  { value: 'Belgium',        en: 'Belgium',           fr: 'Belgique',           de: 'Belgien' },
  { value: 'Switzerland',    en: 'Switzerland',       fr: 'Suisse',             de: 'Schweiz' },
  { value: 'United Kingdom', en: 'United Kingdom',    fr: 'Royaume-Uni',        de: 'Vereinigtes Königreich' },
  { value: 'Netherlands',    en: 'Netherlands',       fr: 'Pays-Bas',           de: 'Niederlande' },
  { value: 'Luxembourg',     en: 'Luxembourg',        fr: 'Luxembourg',         de: 'Luxemburg' },
  { value: 'Austria',        en: 'Austria',           fr: 'Autriche',           de: 'Österreich' },
  { value: 'Spain',          en: 'Spain',             fr: 'Espagne',            de: 'Spanien' },
  { value: 'Italy',          en: 'Italy',             fr: 'Italie',             de: 'Italien' },
  { value: 'Portugal',       en: 'Portugal',          fr: 'Portugal',           de: 'Portugal' },
  { value: 'Ireland',        en: 'Ireland',           fr: 'Irlande',            de: 'Irland' },
  { value: 'United States',  en: 'United States',     fr: 'États-Unis',         de: 'Vereinigte Staaten' },
  { value: 'Canada',         en: 'Canada',            fr: 'Canada',             de: 'Kanada' },
  { value: 'Hungary',        en: 'Hungary',           fr: 'Hongrie',            de: 'Ungarn' },
  { value: 'Martinique',     en: 'Martinique',        fr: 'Martinique',         de: 'Martinique' },
  { value: 'Guadeloupe',     en: 'Guadeloupe',        fr: 'Guadeloupe',         de: 'Guadeloupe' },
  { value: 'Other',          en: 'Other',             fr: 'Autre',              de: 'Andere' },
];


// ── Stored state ────────────────────────────────
// Browsers that block site data — private windows, some in-app browsers —
// throw on any access to localStorage, a plain read included. One unguarded
// read of the saved language used to run at the top of this file, so in those
// browsers the whole script died before the password gate was ever wired up
// and the website was a dead box. Nothing here is essential: a visitor who
// loses this simply picks their language again and re-enters the password.
function lsGet(key)        { try { return localStorage.getItem(key); }   catch { return null; } }
function lsSet(key, value) { try { localStorage.setItem(key, value); }   catch { /* blocked */ } }
function lsRemove(key)     { try { localStorage.removeItem(key); }       catch { /* blocked */ } }
function ssGet(key)        { try { return sessionStorage.getItem(key); } catch { return null; } }
function ssSet(key, value) { try { sessionStorage.setItem(key, value); } catch { /* blocked */ } }

// ── State ────────────────────────────────────────
let lang      = lsGet('weddingLang') || CONFIG.defaultLang;
let editToken = null;
let inviteToken = null;   // from ?h= on a printed invitation

// ── Boot ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Capture edit token before any init so unlock() can use it
  const params = new URLSearchParams(window.location.search);
  editToken = params.get('rsvp') || null;
  // ?h=<household token> is what the QR on a printed invitation carries. It
  // identifies the invitation, so the password gate has nothing left to
  // protect — making someone type a password after scanning their own
  // invitation is the friction the code was there to remove.
  inviteToken = params.get('h') || null;
  if (editToken || inviteToken) window.history.replaceState({}, '', window.location.pathname);

  applyLang(lang);
  initGate();
  initNav();
  initModal();
  initLangModal();
  initRSVP();
  initRecognition();
  initSongs();
  initFilters();
  initGifts();
});

// ── Language ─────────────────────────────────────
function applyLang(l) {
  lang = l;
  const t = T[l] || T.en;
  lsSet('weddingLang', l);
  document.documentElement.lang = l;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key] != null) el.textContent = t[key];
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.dataset.i18nAria;
    if (t[key] != null) el.setAttribute('aria-label', t[key]);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (t[key] != null) el.setAttribute('placeholder', t[key]);
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === l);
  });

  renderBanner();
  renderSongStatus();
  renderSongs();
  // The gift cards are built in JS, so walking [data-i18n] does not reach
  // them — and the amounts are formatted to the language too, so "1 200 €"
  // has to become "1,200 €" on the same switch.
  if (giftData) { buildGiftFilters(); renderGifts(); if (giftChosen) renderGiftPay(); }
  renderCountrySelect();
  document.querySelectorAll('#attendees-list .attendee-block').forEach(syncFridayLock);
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.lang-btn');
  if (btn && btn.dataset.lang) applyLang(btn.dataset.lang);
});

// ── Password Gate ─────────────────────────────────
function initGate() {
  const gate   = document.getElementById('gate');
  const site   = document.getElementById('site');
  const input  = document.getElementById('password-input');
  const submit = document.getElementById('password-submit');
  const err    = document.getElementById('gate-error');

  // A scanned invitation carries its own credential; let it straight in.
  if (inviteToken || ssGet(CONFIG.sessionKey) === '1') {
    ssSet(CONFIG.sessionKey, '1');
    unlock(gate, site);
    return;
  }

  function attempt() {
    const val = input.value.trim().toLowerCase();
    if (val === CONFIG.password.toLowerCase()) {
      ssSet(CONFIG.sessionKey, '1');
      gate.classList.add('fade-out');
      setTimeout(() => unlock(gate, site), 500);
    } else {
      err.classList.add('visible');
      input.classList.add('shake');
      input.value = '';
      setTimeout(() => {
        input.classList.remove('shake');
        input.focus();
      }, 360);
    }
  }

  submit.addEventListener('click', attempt);
  input.addEventListener('keydown', e => {
    err.classList.remove('visible');
    if (e.key === 'Enter') attempt();
  });

  input.focus();
}

function unlock(gate, site) {
  gate.style.display = 'none';
  site.classList.add('visible');
  handleScroll();
  if (editToken || inviteToken) setTimeout(openRSVP, 400);
}

// ── Navigation ────────────────────────────────────
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu= document.getElementById('mobile-menu');
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links .nav-link');

  window.addEventListener('scroll', handleScroll, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  document.querySelectorAll('.nav-mobile .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  initNavGroups();

  // Highlight the active section — and, for a section that only appears
  // inside a group's menu, the group that holds it. Matching the href alone
  // would leave the bar with nothing lit while reading Programme or Map.
  const groups   = document.querySelectorAll('.nav-group');
  const navSubs  = document.querySelectorAll('.nav-menu .nav-sub');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
      navSubs.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
      groups.forEach(g => {
        const owns = (g.dataset.sections || '').split(/\s+/).indexOf(id) !== -1;
        const btn  = g.querySelector('.nav-group-btn');
        if (btn) btn.classList.toggle('active', owns);
      });
    });
  }, { threshold: 0.35 });

  sections.forEach(s => io.observe(s));
}

// A group opens on click rather than hover: hover menus are awkward on a
// laptop trackpad and impossible on a touchscreen that is still wide enough
// to show the bar.
function initNavGroups() {
  const groups = Array.prototype.slice.call(document.querySelectorAll('.nav-group'));
  if (!groups.length) return;

  const closeAll = function (except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('open');
      const b = g.querySelector('.nav-group-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  };

  groups.forEach(function (g) {
    const btn = g.querySelector('.nav-group-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const willOpen = !g.classList.contains('open');
      closeAll(g);
      g.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
    // Picking a destination closes the menu behind you.
    g.querySelectorAll('.nav-sub').forEach(function (a) {
      a.addEventListener('click', function () { closeAll(null); });
    });
  });

  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });
}

function handleScroll() {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
}

// ── Filters (Accommodation + Activities) ──────────
function initFilters() {
  setupFilterGroup({
    scope: document.getElementById('accommodation'),
    cardSelector: '.hotel-card',
    noResultsSelector: '.filter-empty',
  });
  setupFilterGroup({
    scope: document.getElementById('activities'),
    cardSelector: '.activity-card',
    noResultsSelector: '.filter-empty',
    catGroupSelector: '.activities-cat',
  });
}

function setupFilterGroup({ scope, cardSelector, noResultsSelector, catGroupSelector }) {
  if (!scope) return;
  const state = {};
  const cards = scope.querySelectorAll(cardSelector);
  const noResults = scope.querySelector(noResultsSelector);
  const pills = scope.querySelectorAll('.filter-pill');
  const catGroups = catGroupSelector ? scope.querySelectorAll(catGroupSelector) : [];

  pills.forEach(pill => { state[pill.dataset.filterGroup] = 'all'; });

  function applyFilters() {
    let visible = 0;
    cards.forEach(card => {
      const show = Object.keys(state).every(group => {
        if (state[group] === 'all') return true;
        if (group === 'capacity') return parseInt(card.dataset.capacity) >= parseInt(state[group]);
        return card.dataset[group] === state[group];
      });
      card.classList.toggle('hidden', !show);
      if (show) visible++;
    });
    catGroups.forEach(group => {
      const anyVisible = [...group.querySelectorAll(cardSelector)].some(c => !c.classList.contains('hidden'));
      group.classList.toggle('hidden', !anyVisible);
    });
    if (noResults) noResults.style.display = visible === 0 ? 'block' : 'none';
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const group = pill.dataset.filterGroup;
      const value = pill.dataset.filterValue;
      state[group] = value;
      scope.querySelectorAll(`.filter-pill[data-filter-group="${group}"]`).forEach(p => {
        p.classList.toggle('active', p.dataset.filterValue === value);
      });
      applyFilters();
    });
  });

  applyFilters();
}

// ── Calendar Modal ────────────────────────────────
function initModal() {
  const overlay   = document.getElementById('modal-overlay');
  const closeBtn  = document.getElementById('modal-close');
  const saveBtn   = document.getElementById('save-the-date-btn');

  saveBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  overlay.querySelectorAll('.cal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCalendar(btn.dataset.cal);
      closeModal();
    });
  });
}

// ── Language Modal (compact nav) ──────────────────
function initLangModal() {
  const trigger  = document.getElementById('lang-icon-btn');
  const overlay  = document.getElementById('lang-overlay');
  const closeBtn = document.getElementById('lang-modal-close');
  if (!trigger || !overlay) return;

  function open() {
    overlay.classList.add('open');
    overlay.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelectorAll('.lang-btn').forEach(btn => btn.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) close();
  });
}

function openModal() {
  const o = document.getElementById('modal-overlay');
  o.classList.add('open');
  o.removeAttribute('aria-hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const o = document.getElementById('modal-overlay');
  o.classList.remove('open');
  o.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function calendarUrls(e) {
  const enc = encodeURIComponent;
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE` +
             `&text=${enc(e.title)}&dates=${e.startUtc}/${e.endUtc}` +
             `&details=${enc(e.description)}&location=${enc(e.location)}`,

    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?` +
              `subject=${enc(e.title)}&startdt=${e.startPlain}` +
              `&enddt=${e.endPlain}&location=${enc(e.location)}&body=${enc(e.description)}`,

    office365: `https://outlook.office.com/calendar/0/deeplink/compose?` +
                `subject=${enc(e.title)}&startdt=${e.startPlain}` +
                `&enddt=${e.endPlain}&location=${enc(e.location)}&body=${enc(e.description)}`,

    yahoo: `https://calendar.yahoo.com/?v=60&title=${enc(e.title)}` +
            `&st=${e.startLocal}&et=${e.endLocal}` +
            `&desc=${enc(e.description)}&in_loc=${enc(e.location)}`,
  };
}

function addToCalendar(type) {
  // A downloaded file can hold both days, so give them both in one click.
  if (type === 'apple' || type === 'ical') {
    downloadICS([EVENT_FRIDAY, EVENT]);
    return;
  }
  // Web calendars accept one event per link, and opening a second window
  // would be swallowed by popup blockers — so add Saturday now and offer
  // Friday as its own deliberate click.
  const urls = calendarUrls(EVENT);
  if (urls[type]) {
    window.open(urls[type], '_blank', 'noopener,noreferrer');
    showFridayFollowUp(type);
  }
}

function showFridayFollowUp(type) {
  const host = document.getElementById('cal-friday-followup');
  if (!host) return;
  const t = T[lang] || T.en;
  const url = calendarUrls(EVENT_FRIDAY)[type];
  if (!url) return;
  host.innerHTML =
    `<p class="cal-followup-note">${escHtml(t.cal_friday_note)}</p>` +
    `<a class="btn btn-outline btn-full" href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">` +
    `${escHtml(t.cal_friday_btn)}</a>`;
  host.style.display = 'block';
}

function downloadICS(events) {
  const list = Array.isArray(events) ? events : [events || EVENT];
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eléonore & Hubert Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-TIMEZONE:Europe/Paris',
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Paris',
    'X-LIC-LOCATION:Europe/Paris',
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:+0100',
    'TZOFFSETTO:+0200',
    'TZNAME:CEST',
    'DTSTART:19700329T020000',
    'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0100',
    'TZNAME:CET',
    'DTSTART:19701025T030000',
    'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10',
    'END:STANDARD',
    'END:VTIMEZONE',
  ].concat(
    // One VEVENT per day, each with its own UID so calendars treat them as
    // separate entries rather than overwriting one another.
    list.reduce(function(acc, e) {
      return acc.concat([
        'BEGIN:VEVENT',
        `DTSTART;TZID=Europe/Paris:${e.startLocal}`,
        `DTEND;TZID=Europe/Paris:${e.endLocal}`,
        `SUMMARY:${e.title}`,
        `LOCATION:${e.location.replace(/,/g, '\\,')}`,
        `DESCRIPTION:${e.description}`,
        'STATUS:CONFIRMED',
        'SEQUENCE:0',
        `UID:${e.uid}`,
        'END:VEVENT',
      ]);
    }, [])
  ).concat([
    'END:VCALENDAR',
  ]).join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'eleonore-hubert-wedding.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ══════════════════════════════════════════════════
// RSVP MODAL
// ══════════════════════════════════════════════════

let attendeeCount = 0;

function initRSVP() {
  document.getElementById('rsvp-btn').addEventListener('click', openRSVP);
  document.getElementById('rsvp-close').addEventListener('click', closeRSVP);
  document.getElementById('rsvp-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('rsvp-overlay')) closeRSVP();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.getElementById('rsvp-overlay').classList.contains('open')) closeRSVP();
  });
  document.getElementById('add-attendee-btn').addEventListener('click', () => addAttendee());
  document.getElementById('rsvp-form').addEventListener('submit', handleRSVPSubmit);

  const editBtn = document.getElementById('rsvp-edit-btn');
  if (editBtn) editBtn.addEventListener('click', () => {
    showRSVPFormView();
    revealMainFields();
    if (editToken) fetchExistingRSVP(editToken);
  });

  // Keep attendee guest labels updated on lang change
  const origApplyLang = window.__origApplyLang;
  if (!origApplyLang) {
    // Patch lang switcher to also renumber attendees
    document.addEventListener('click', e => {
      if (e.target.closest('.lang-btn')) setTimeout(renumberAttendees, 10);
    });
  }

  addAttendee(true);
  renderCountrySelect();

  const country = document.getElementById('f-country');
  if (country) country.addEventListener('change', syncCountryOther);

  ['f-firstname', 'f-lastname'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', syncContactToGuest1);
  });
  syncContactToGuest1();
}

async function openRSVP() {
  const overlay = document.getElementById('rsvp-overlay');
  overlay.classList.add('open');
  overlay.removeAttribute('aria-hidden');
  document.body.style.overflow = 'hidden';

  // Reopening after a submit used to land back on the thank-you screen with
  // no way forward, so always return to the form and let the branches below
  // decide what it should contain.
  showRSVPFormView();
  syncContactToGuest1();

  await recognitionPromise;
  if (editToken) {
    revealMainFields();
    fetchExistingRSVP(editToken);
  } else if (householdToken && householdPartySize) {
    scaffoldAttendeesForHousehold();
    revealMainFields();
  }
}

function showRSVPFormView() {
  const form    = document.getElementById('rsvp-form-view');
  const success = document.getElementById('rsvp-success-view');
  if (form)    form.style.display = 'block';
  if (success) success.style.display = 'none';
  const modal = document.querySelector('.rsvp-modal');
  if (modal) modal.scrollTop = 0;
}

function closeRSVP() {
  const overlay = document.getElementById('rsvp-overlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ── Attendee blocks ───────────────────────────────
function addAttendee(isFirst = false, prefill = null) {
  const idx  = attendeeCount++;
  const t    = T[lang] || T.en;
  const list = document.getElementById('attendees-list');

  const block = document.createElement('div');
  block.className = 'attendee-block';
  block.dataset.index = idx;
  if (isFirst) block.dataset.isContact = 'true';

  const checked    = s => prefill && prefill.status === s ? 'checked' : '';
  const checkedFri = s => prefill && prefill.friday === s ? 'checked' : '';

  const allergiesField = `
    <div class="form-group">
      <label class="form-label">
        <span data-i18n="rsvp_allergies">${t.rsvp_allergies}</span>
      </label>
      <input type="text" name="att_allergies_${idx}" class="form-input att-allergies"
             data-i18n-placeholder="rsvp_allergies_placeholder"
             placeholder="${t.rsvp_allergies_placeholder}"
             value="${prefill ? escHtml(prefill.allergies || '') : ''}">
    </div>`;

  const nameFields = isFirst
    ? `<div class="form-group">
        <div class="att-contact-name"></div>
      </div>`
    : `<div class="form-row">
        <div class="form-group">
          <label class="form-label">
            <span data-i18n="rsvp_firstname">${t.rsvp_firstname}</span> <span class="req">*</span>
          </label>
          <input type="text" name="att_firstname_${idx}" class="form-input att-firstname"
                 value="${prefill ? escHtml(prefill.firstName || '') : ''}">
          <div class="form-error att-err-firstname"></div>
        </div>
        <div class="form-group">
          <label class="form-label">
            <span data-i18n="rsvp_lastname">${t.rsvp_lastname}</span> <span class="req">*</span>
          </label>
          <input type="text" name="att_lastname_${idx}" class="form-input att-lastname"
                 value="${prefill ? escHtml(prefill.lastName || '') : ''}">
          <div class="form-error att-err-lastname"></div>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">
          <span data-i18n="rsvp_relationship">${t.rsvp_relationship}</span>
        </label>
        <input type="text" name="att_relationship_${idx}" class="form-input att-relationship"
               data-i18n-placeholder="rsvp_relationship_placeholder"
               placeholder="${t.rsvp_relationship_placeholder}"
               value="${prefill ? escHtml(prefill.relationship || '') : ''}">
      </div>`;

  block.innerHTML = `
    <div class="attendee-header">
      <span class="attendee-num"></span>
      ${!isFirst ? `<button type="button" class="attendee-remove">${t.rsvp_remove}</button>` : ''}
    </div>
    ${nameFields}
    <div class="form-group">
      <label class="form-label">
        <span data-i18n="rsvp_attendance">${t.rsvp_attendance}</span> <span class="req">*</span>
        <span class="form-hint" data-i18n="rsvp_attendance_hint">${t.rsvp_attendance_hint}</span>
      </label>
      <div class="radio-group">
        <label class="radio-option">
          <input type="radio" name="att_status_${idx}" value="yes" ${checked('yes')}>
          <span class="radio-dot"></span>
          <span class="radio-text" data-i18n="rsvp_yes">${t.rsvp_yes}</span>
        </label>
        <label class="radio-option">
          <input type="radio" name="att_status_${idx}" value="maybe" ${checked('maybe')}>
          <span class="radio-dot"></span>
          <span class="radio-text" data-i18n="rsvp_maybe">${t.rsvp_maybe}</span>
        </label>
        <label class="radio-option">
          <input type="radio" name="att_status_${idx}" value="no" ${checked('no')}>
          <span class="radio-dot"></span>
          <span class="radio-text" data-i18n="rsvp_no">${t.rsvp_no}</span>
        </label>
      </div>
      <div class="form-error att-err-status"></div>
    </div>
    <div class="form-group att-friday-group">
      <label class="form-label">
        <span data-i18n="rsvp_friday">${t.rsvp_friday}</span> <span class="req">*</span>
        <span class="form-hint" data-i18n="rsvp_friday_hint">${t.rsvp_friday_hint}</span>
      </label>
      <div class="radio-group">
        <label class="radio-option">
          <input type="radio" name="att_friday_${idx}" value="yes" ${checkedFri('yes')}>
          <span class="radio-dot"></span>
          <span class="radio-text" data-i18n="rsvp_friday_yes">${t.rsvp_friday_yes}</span>
        </label>
        <label class="radio-option">
          <input type="radio" name="att_friday_${idx}" value="no" ${checkedFri('no')}>
          <span class="radio-dot"></span>
          <span class="radio-text" data-i18n="rsvp_friday_no">${t.rsvp_friday_no}</span>
        </label>
      </div>
      <div class="form-error att-err-friday"></div>
    </div>
    ${allergiesField}
  `;

  const removeBtn = block.querySelector('.attendee-remove');
  if (removeBtn) removeBtn.addEventListener('click', () => { block.remove(); renumberAttendees(); });

  // Friday only exists for people who are actually coming on the Saturday,
  // so declining Saturday closes it rather than leaving an impossible
  // combination available and rejecting it later.
  block.querySelectorAll(`input[name="att_status_${idx}"]`).forEach(r => {
    r.addEventListener('change', () => syncFridayLock(block));
  });

  list.appendChild(block);
  syncFridayLock(block);
  renumberAttendees();
}

// Friday is available unless Saturday is a flat no. "Maybe" still counts as
// coming, so it leaves the choice open.
function syncFridayLock(block) {
  const idx   = block.dataset.index;
  const group = block.querySelector('.att-friday-group');
  if (!group) return;

  const status = block.querySelector(`input[name="att_status_${idx}"]:checked`);
  const locked = !!status && status.value === 'no';

  group.classList.toggle('is-locked', locked);
  block.querySelectorAll(`input[name="att_friday_${idx}"]`).forEach(r => {
    r.disabled = locked;
    if (locked) r.checked = r.value === 'no';
  });
  if (locked) {
    const err = block.querySelector('.att-err-friday');
    if (err) err.classList.remove('visible');
  }
}

// ── Country ───────────────────────────────────────
// Rebuilt on every language change. The selected value is restored after,
// so switching language re-labels the list without losing the choice.
function renderCountrySelect() {
  const sel = document.getElementById('f-country');
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = COUNTRIES.map(c =>
    `<option value="${escHtml(c.value)}">${escHtml(c[lang] || c.en)}</option>`
  ).join('');
  sel.value = current;
  syncCountryOther();
}

function syncCountryOther() {
  const sel   = document.getElementById('f-country');
  const other = document.getElementById('f-country-other');
  if (!sel || !other) return;
  const show = sel.value === 'Other';
  other.style.display = show ? '' : 'none';
  if (!show) other.value = '';
}

// Put a stored country back into the form. Anything not on the list — an
// older sheet entry, or something typed into "Other" — selects Other and
// goes in the free-text box rather than being silently dropped.
function setCountry(value) {
  const sel   = document.getElementById('f-country');
  const other = document.getElementById('f-country-other');
  if (!sel) return;
  const v = (value || '').trim();
  const known = COUNTRIES.some(c => c.value && c.value !== 'Other' && c.value === v);
  if (!v)          { sel.value = '';      if (other) other.value = ''; }
  else if (known)  { sel.value = v;       if (other) other.value = ''; }
  else             { sel.value = 'Other'; if (other) other.value = v; }
  syncCountryOther();
}

function collectCountry() {
  const sel   = document.getElementById('f-country');
  const other = document.getElementById('f-country-other');
  if (!sel) return '';
  if (sel.value === 'Other') return ((other && other.value) || '').trim();
  return sel.value;
}

function syncContactToGuest1() {
  const fn = (document.getElementById('f-firstname') || {}).value?.trim() || '';
  const ln = (document.getElementById('f-lastname')  || {}).value?.trim() || '';
  const display = document.querySelector('#attendees-list [data-is-contact] .att-contact-name');
  if (display) display.textContent = [fn, ln].filter(Boolean).join(' ');
}

function renumberAttendees() {
  const t = T[lang] || T.en;
  document.querySelectorAll('#attendees-list .attendee-block').forEach((b, i) => {
    const label = b.querySelector('.attendee-num');
    if (label) label.textContent = `${t.rsvp_guest} ${i + 1}`;
  });
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Collect & validate ────────────────────────────
function collectFormData() {
  const form = document.getElementById('rsvp-form');
  const attendees = [];
  document.querySelectorAll('#attendees-list .attendee-block').forEach(block => {
    // Scoped by name: with two radio groups in a block, ":checked" alone
    // would return whichever happened to come first in the DOM.
    const idx      = block.dataset.index;
    const statusEl = block.querySelector(`input[name="att_status_${idx}"]:checked`);
    const fridayEl = block.querySelector(`input[name="att_friday_${idx}"]:checked`);
    let firstName, lastName, relationship;
    if (block.dataset.isContact) {
      firstName = form.firstName.value.trim();
      lastName  = form.lastName.value.trim();
      relationship = '';
    } else {
      firstName = (block.querySelector('.att-firstname') || {}).value?.trim() || '';
      lastName  = (block.querySelector('.att-lastname')  || {}).value?.trim() || '';
      relationship = (block.querySelector('.att-relationship') || {}).value?.trim() || '';
    }
    const allergies = (block.querySelector('.att-allergies') || {}).value?.trim() || '';
    const status = statusEl ? statusEl.value : '';
    attendees.push({
      firstName, lastName, relationship, allergies, status,
      // Nobody comes on the Friday without the Saturday.
      friday: status === 'no' ? 'no' : (fridayEl ? fridayEl.value : ''),
    });
  });
  return {
    email:     form.email.value.trim(),
    phone:     form.phone.value.trim(),
    firstName: form.firstName.value.trim(),
    lastName:  form.lastName.value.trim(),
    address:   form.address.value.trim(),
    country:   collectCountry(),
    attendees,
  };
}

function validateForm(data) {
  let valid = true;
  const t = T[lang] || T.en;

  document.querySelectorAll('.form-error').forEach(el => {
    el.textContent = ''; el.classList.remove('visible');
  });

  function showErr(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add('visible'); }
    valid = false;
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    showErr('err-email', t.rsvp_err_email);
  if (!data.firstName) showErr('err-firstName', t.rsvp_err_required);
  if (!data.lastName)  showErr('err-lastName',  t.rsvp_err_required);
  if (!data.address)   showErr('err-address',   t.rsvp_err_required);
  if (!data.country)   showErr('err-country',   t.rsvp_err_required);

  document.querySelectorAll('#attendees-list .attendee-block').forEach(block => {
    const fnEl      = block.querySelector('.att-firstname');
    const lnEl      = block.querySelector('.att-lastname');
    const idx       = block.dataset.index;
    const statusEl  = block.querySelector(`input[name="att_status_${idx}"]:checked`);
    const fridayEl  = block.querySelector(`input[name="att_friday_${idx}"]:checked`);
    const fnErr     = block.querySelector('.att-err-firstname');
    const lnErr     = block.querySelector('.att-err-lastname');
    const statusErr = block.querySelector('.att-err-status');
    const fridayErr = block.querySelector('.att-err-friday');
    if (fnEl && !fnEl.value.trim() && fnErr) {
      fnErr.textContent = t.rsvp_err_required; fnErr.classList.add('visible'); valid = false;
    }
    if (lnEl && !lnEl.value.trim() && lnErr) {
      lnErr.textContent = t.rsvp_err_required; lnErr.classList.add('visible'); valid = false;
    }
    if (!statusEl && statusErr) {
      statusErr.textContent = t.rsvp_err_attendance; statusErr.classList.add('visible'); valid = false;
    }
    const declined = statusEl && statusEl.value === 'no';
    if (!declined && !fridayEl && fridayErr) {
      fridayErr.textContent = t.rsvp_err_friday; fridayErr.classList.add('visible'); valid = false;
    }
  });

  return valid;
}

// ── Submit ────────────────────────────────────────
async function handleRSVPSubmit(e) {
  e.preventDefault();
  const data = collectFormData();
  if (!validateForm(data)) return;

  if (!RSVP_ENDPOINT) {
    alert('Backend not configured — add your Apps Script URL to RSVP_ENDPOINT in script.js.');
    return;
  }

  const btn = document.getElementById('rsvp-submit-btn');
  btn.classList.add('btn-loading');

  const payload = editToken
    ? { action: 'update', token: editToken, lang, householdToken: householdToken || '', ...data }
    : { action: 'submit', lang, householdToken: householdToken || '', ...data };

  try {
    const res    = await fetch(RSVP_ENDPOINT, { method: 'POST', body: JSON.stringify(payload) });
    const result = await res.json();
    if (result.success) {
      document.getElementById('rsvp-form-view').style.display  = 'none';
      document.getElementById('rsvp-success-view').style.display = 'block';
      document.querySelector('.rsvp-modal').scrollTop = 0;
      if (result.token) {
        editToken = result.token;
        // Remember this guest for next time, even if they weren't matched
        // against the guest list (self-added) — same "no login" recognition.
        lsSet('weddingEditToken', result.token);
      }
      // Reflect the new state on the page straight away, rather than only
      // after the guest happens to reload.
      setRecognition('responded', data.firstName || '', (data.attendees || []).length);
    } else {
      alert('Something went wrong. Please try again.');
    }
  } catch {
    alert('Connection error. Please try again.');
  } finally {
    btn.classList.remove('btn-loading');
  }
}

// ── Pre-fill from edit link ───────────────────────
async function fetchExistingRSVP(token) {
  if (!RSVP_ENDPOINT) return;
  try {
    const res    = await fetch(`${RSVP_ENDPOINT}?token=${encodeURIComponent(token)}`);
    const result = await res.json();
    if (result.success && result.data) {
      prefillForm(result.data);
      const label = document.getElementById('rsvp-submit-label');
      if (label) label.setAttribute('data-i18n', 'rsvp_update');
      applyLang(lang);
    }
  } catch { /* silently fail — form stays blank */ }
}

function prefillForm(data) {
  const form = document.getElementById('rsvp-form');
  form.email.value     = data.email     || '';
  form.phone.value     = data.phone     || '';
  form.firstName.value = data.firstName || '';
  form.lastName.value  = data.lastName  || '';
  form.address.value   = data.address   || '';
  setCountry(data.country);

  document.getElementById('attendees-list').innerHTML = '';
  attendeeCount = 0;

  const attendees = data.attendees || [];
  attendees.forEach((att, i) => addAttendee(i === 0, att));
  if (attendees.length === 0) addAttendee(true);
  syncContactToGuest1();
}

// ══════════════════════════════════════════════════
// GUEST RECOGNITION — "remember me" without login
// A guest types their name once; if we find them on the pre-loaded guest
// list, they confirm it's them and we remember their household in this
// browser (no link, no account). If we can't find them, they just fill in
// their own details and get flagged "Self-added" in the sheet.
// ══════════════════════════════════════════════════

let householdToken     = lsGet('weddingHouseholdToken') || null;
let householdPartySize = null;
let householdGuests    = [];   // names of everyone on the invitation
let lastMatches        = [];   // candidates from the most recent search
let recognition        = null; // {status, name, count} for the greeting banner
let recognitionPromise = Promise.resolve();

const GREETING_SKIP_WORDS = ['mr', 'mrs', 'ms', 'mme', 'melle', 'mlle', 'herr', 'frau', 'and', 'et', 'und', 'the'];

function extractGreetingName(label) {
  const words = (label || '').split(/\s+/).filter(Boolean);
  for (const w of words) {
    const clean = w.replace(/[^\p{L}-]/gu, '');
    if (clean && GREETING_SKIP_WORDS.indexOf(clean.toLowerCase()) === -1) return clean;
  }
  return words[0] || '';
}

function initRecognition() {
  const input   = document.getElementById('rsvp-find-input');
  const findBtn = document.getElementById('rsvp-find-btn');
  const skipBtn = document.getElementById('rsvp-find-skip');
  const notYouBtn = document.getElementById('recognition-not-you');

  if (findBtn) findBtn.addEventListener('click', runNameSearch);
  if (input) input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); runNameSearch(); }
  });
  if (skipBtn) skipBtn.addEventListener('click', () => revealMainFields());
  if (notYouBtn) notYouBtn.addEventListener('click', () => clearRecognition(true));

  const actionBtn = document.getElementById('recognition-action');
  if (actionBtn) actionBtn.addEventListener('click', openRSVP);

  if (editToken) return; // came via an emailed edit link this load — untouched, no banner

  // A scanned invitation names its household outright, so it replaces
  // whatever this browser had remembered — the phone may be shared.
  if (inviteToken) {
    householdToken = inviteToken;
    lsSet('weddingHouseholdToken', inviteToken);
    recognitionPromise = silentRecognizeByHousehold(inviteToken);
  } else if (householdToken) {
    recognitionPromise = silentRecognizeByHousehold(householdToken);
  } else {
    const storedEditToken = lsGet('weddingEditToken');
    if (storedEditToken) recognitionPromise = silentRecognizeByEditToken(storedEditToken);
  }
}

async function silentRecognizeByHousehold(token) {
  if (!RSVP_ENDPOINT) return;
  try {
    const res    = await fetch(RSVP_ENDPOINT, { method: 'POST', body: JSON.stringify({ action: 'lookupByToken', householdToken: token }) });
    const result = await res.json();
    if (!result.success) { clearRecognition(); return; }

    const t = T[lang] || T.en;
    if (result.status === 'responded') {
      editToken = result.editToken;
      setRecognition('responded',
        result.data.firstName || extractGreetingName(result.label),
        (result.data.attendees || []).length);
    } else {
      householdPartySize = result.partySize;
      householdGuests    = result.guests || [];
      setRecognition('pending', extractGreetingName(result.label), result.partySize || 0);
    }
  } catch { /* stay silent — treat as unrecognized */ }
}

async function silentRecognizeByEditToken(token) {
  if (!RSVP_ENDPOINT) return;
  try {
    const res    = await fetch(`${RSVP_ENDPOINT}?token=${encodeURIComponent(token)}`);
    const result = await res.json();
    if (!result.success || !result.data) { lsRemove('weddingEditToken'); return; }
    editToken = token;
    setRecognition('responded', result.data.firstName || '',
                   (result.data.attendees || []).length);
  } catch { /* stay silent */ }
}

async function runNameSearch() {
  const input     = document.getElementById('rsvp-find-input');
  const resultsEl = document.getElementById('rsvp-find-results');
  const t = T[lang] || T.en;
  const name = (input.value || '').trim();
  if (!name || !RSVP_ENDPOINT || !resultsEl) return;

  const staticSkip = document.getElementById('rsvp-find-skip');
  if (staticSkip) staticSkip.style.display = 'none';
  resultsEl.innerHTML = `<p class="rsvp-find-status">${t.rsvp_find_searching}</p>`;

  try {
    const res    = await fetch(RSVP_ENDPOINT, { method: 'POST', body: JSON.stringify({ action: 'lookupByName', name }) });
    const result = await res.json();
    renderFindResults(result.matches || []);
  } catch {
    resultsEl.innerHTML = '';
    if (staticSkip) staticSkip.style.display = '';
  }
}

function renderFindResults(matches) {
  const resultsEl = document.getElementById('rsvp-find-results');
  const t = T[lang] || T.en;
  if (!resultsEl) return;

  // Nothing found: never advance on our own — a form appearing by itself
  // reads as the site having lost their answer. Offer an explicit choice.
  if (matches.length === 0) {
    resultsEl.innerHTML = `
      <p class="rsvp-find-status">${t.rsvp_find_no_matches}</p>
      <button type="button" class="btn btn-primary btn-full rsvp-find-manual" id="rsvp-find-manual-btn">${t.rsvp_find_manual_btn}</button>
      <p class="rsvp-find-retry">${t.rsvp_find_retry}</p>
    `;
    const manualBtn = document.getElementById('rsvp-find-manual-btn');
    if (manualBtn) manualBtn.addEventListener('click', () => revealMainFields());
    return;
  }

  // Keep the full match objects around so the household's names survive the
  // trip through the DOM without being stuffed into data- attributes.
  lastMatches = matches;

  const items = matches.map((m, i) =>
    `<button type="button" class="rsvp-find-candidate" data-idx="${i}">${escHtml(m.label)}</button>`
  ).join('');

  resultsEl.innerHTML = `
    <p class="rsvp-find-status">${t.rsvp_find_prompt}</p>
    ${items}
    <button type="button" class="btn btn-outline btn-full rsvp-find-manual" id="rsvp-find-none-btn">${t.rsvp_find_none}</button>
  `;

  resultsEl.querySelectorAll('.rsvp-find-candidate').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = lastMatches[parseInt(btn.dataset.idx, 10)];
      if (m) confirmHousehold(m.token, m.partySize, m.guests, m.label);
    });
  });
  const noneBtn = document.getElementById('rsvp-find-none-btn');
  if (noneBtn) noneBtn.addEventListener('click', () => revealMainFields());
}

async function confirmHousehold(token, partySize, guests, label) {
  householdToken = token;
  householdPartySize = partySize ? parseInt(partySize, 10) : null;
  householdGuests = Array.isArray(guests) ? guests : [];
  lsSet('weddingHouseholdToken', token);
  scaffoldAttendeesForHousehold();
  revealMainFields();
  // Greet them straight away rather than only on the next visit, so someone
  // who picked the wrong household can undo it immediately.
  setRecognition('pending', extractGreetingName(label || ''), householdPartySize || 0);
}

// Build one attendee block per seat on the invitation, pre-filled with the
// names we already hold. Seats with no name in the guest list stay blank for
// the guest to complete.
function scaffoldAttendeesForHousehold() {
  const guests = householdGuests || [];
  const n = parseInt(householdPartySize, 10) || guests.length;
  if (!n) return;

  // The person who matched the search is offered as the contact.
  const first = guests[0];
  if (first) {
    const fn = document.getElementById('f-firstname');
    const ln = document.getElementById('f-lastname');
    if (fn && !fn.value.trim()) fn.value = first.firstName || '';
    if (ln && !ln.value.trim()) ln.value = first.lastName || '';
  }

  document.getElementById('attendees-list').innerHTML = '';
  attendeeCount = 0;
  for (let i = 0; i < n; i++) {
    const g = guests[i] || {};
    addAttendee(i === 0, i === 0 ? null : {
      firstName: g.firstName || '',
      lastName:  g.lastName  || '',
    });
  }
  syncContactToGuest1();
}

function revealMainFields() {
  const step = document.getElementById('rsvp-find-step');
  const main = document.getElementById('rsvp-main-fields');
  if (step) step.style.display = 'none';
  if (main) main.style.display = 'block';
}

// The banner is stored as state, not as a finished string, so switching
// language re-renders it. Writing the text once left it stuck in whichever
// language happened to be active when the guest was first recognised.
function setRecognition(status, name, count) {
  recognition = { status: status, name: name || '', count: count || 0 };
  renderBanner();
}

function renderBanner() {
  const banner = document.getElementById('recognition-banner');
  const textEl = document.getElementById('recognition-text');
  const actionBtn = document.getElementById('recognition-action');
  if (!banner || !textEl) return;

  if (!recognition) { banner.style.display = 'none'; return; }

  const t = T[lang] || T.en;
  const key = recognition.status === 'responded' ? 'recognition_greeting_responded'
            : recognition.status === 'cleared'   ? 'recognition_greeting_cleared'
            : 'recognition_greeting_pending';
  // "confirmed for 2" reads as a date; the noun has to come with the number,
  // and it has to agree — one guest, two guests.
  const n = Number(recognition.count) || 0;
  const people = (n === 1 ? (t.recognition_people_one || '1')
                          : (t.recognition_people_many || '{n}')).replace('{n}', String(n));
  textEl.textContent = (t[key] || '')
    .replace('{name}', recognition.name)
    .replace('{count}', people);

  if (actionBtn) {
    actionBtn.textContent = recognition.status === 'responded' ? t.recognition_edit
                          : recognition.status === 'cleared'   ? t.recognition_find
                          : t.recognition_rsvp;
  }
  // Nothing to disown once the identity is already cleared.
  const cleared = recognition.status === 'cleared';
  const notYou = document.getElementById('recognition-not-you');
  const sep    = document.querySelector('.recognition-sep');
  if (notYou) notYou.style.display = cleared ? 'none' : '';
  if (sep)    sep.style.display    = cleared ? 'none' : '';
  banner.style.display = 'block';
}

// ══════════════════════════════════════════════════
// SONG SUGGESTIONS
// Anyone can add a track from the welcome page. If the recogniser already
// knows who they are we credit them by name; otherwise the suggestion goes
// in anonymously rather than asking for a name they've already given us.
// ══════════════════════════════════════════════════

let songsCache     = null;  // last list from the backend, newest first
let songsStatusKey = '';    // stored as a key so it survives a language switch

// You see the playlist once you have put something on it. The flag is
// per-browser and purely cosmetic — localStorage throws in some private
// windows, and a visitor who loses it simply adds another song.
const SONGS_CONTRIBUTED_KEY = 'weddingSongAdded';

let songContributed = false;  // this page view, for when the stored flag cannot be kept

function hasContributedSong() {
  return songContributed || lsGet(SONGS_CONTRIBUTED_KEY) === '1';
}

function markSongContributed() {
  songContributed = true;
  lsSet(SONGS_CONTRIBUTED_KEY, '1');
  renderSongsViewLink();
}

function renderSongsViewLink() {
  const btn = document.getElementById('songs-view-btn');
  if (btn) btn.hidden = !hasContributedSong();
}

function initSongs() {
  const form    = document.getElementById('songs-form');
  const viewBtn = document.getElementById('songs-view-btn');

  renderSongsViewLink();
  const overlay = document.getElementById('songs-overlay');
  const closeBtn = document.getElementById('songs-close');

  if (form) form.addEventListener('submit', handleSongSubmit);
  if (viewBtn) viewBtn.addEventListener('click', openSongs);
  if (closeBtn) closeBtn.addEventListener('click', closeSongs);
  if (overlay) overlay.addEventListener('click', e => {
    if (e.target === overlay) closeSongs();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) closeSongs();
  });
}

// Whatever we already know them by — the guest-list name first, since it is
// a full name, falling back to the greeting name from the banner.
function suggesterName() {
  const g = (householdGuests || [])[0];
  if (g && (g.firstName || g.lastName)) {
    return [g.firstName, g.lastName].filter(Boolean).join(' ');
  }
  return (recognition && recognition.name) || '';
}

async function handleSongSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('songs-input');
  const btn   = document.getElementById('songs-submit');
  const song  = (input.value || '').trim();
  if (!song) return;

  if (!RSVP_ENDPOINT) { setSongStatus('songs_error'); return; }

  if (btn) btn.disabled = true;
  try {
    const res = await fetch(RSVP_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        action: 'addSong',
        song,
        name: suggesterName(),
        householdToken: householdToken || '',
      }),
    });
    const result = await res.json();
    if (result.success) {
      input.value = '';
      songsCache = result.songs || songsCache;
      // A duplicate still counts — they named a song, it was simply already there.
      markSongContributed();
      setSongStatus(result.duplicate ? 'songs_duplicate' : 'songs_thanks');
    } else {
      setSongStatus('songs_error');
    }
  } catch {
    setSongStatus('songs_error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function setSongStatus(key) {
  songsStatusKey = key || '';
  renderSongStatus();
}

function renderSongStatus() {
  const el = document.getElementById('songs-status');
  if (!el) return;
  const t = T[lang] || T.en;
  el.textContent = songsStatusKey ? (t[songsStatusKey] || '') : '';
  el.classList.toggle('visible', !!songsStatusKey);
}

async function openSongs() {
  const overlay = document.getElementById('songs-overlay');
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.removeAttribute('aria-hidden');
  document.body.style.overflow = 'hidden';

  // Show whatever we already have straight away, then refresh behind it so
  // reopening the popup never looks empty while the fetch is in flight.
  renderSongs();
  if (!RSVP_ENDPOINT) return;
  try {
    const res = await fetch(RSVP_ENDPOINT, {
      method: 'POST', body: JSON.stringify({ action: 'listSongs' }),
    });
    const result = await res.json();
    if (result.success) { songsCache = result.songs || []; renderSongs(); }
  } catch {
    if (!songsCache) { songsCache = []; renderSongs(); }
  }
}

function closeSongs() {
  const overlay = document.getElementById('songs-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderSongs() {
  const list  = document.getElementById('songs-list');
  const count = document.getElementById('songs-modal-count');
  if (!list) return;
  const t = T[lang] || T.en;

  if (songsCache === null) {
    list.innerHTML = `<li class="songs-empty">${t.songs_loading}</li>`;
    if (count) count.textContent = '';
    return;
  }
  if (songsCache.length === 0) {
    list.innerHTML = `<li class="songs-empty">${t.songs_empty}</li>`;
    if (count) count.textContent = '';
    return;
  }

  // Titles only — who suggested what is recorded in the sheet, but the
  // playlist reads as the couple's, not as a leaderboard of guests.
  list.innerHTML = songsCache.map(s => `
    <li class="songs-item">
      <span class="songs-item-title">${escHtml(s.song)}</span>
    </li>`).join('');
  if (count) count.textContent = (t.songs_count || '').replace('{count}', String(songsCache.length));
}

// Put the modal back to its first step and empty everything the previous
// household filled in, so nobody inherits someone else's answers.
function resetRSVPForm() {
  const form = document.getElementById('rsvp-form');
  if (!form) return;
  form.reset();

  const step = document.getElementById('rsvp-find-step');
  const main = document.getElementById('rsvp-main-fields');
  if (step) step.style.display = '';
  if (main) main.style.display = 'none';

  const results = document.getElementById('rsvp-find-results');
  if (results) results.innerHTML = '';
  const skip = document.getElementById('rsvp-find-skip');
  if (skip) skip.style.display = '';
  const input = document.getElementById('rsvp-find-input');
  if (input) input.value = '';
  lastMatches = [];

  document.getElementById('attendees-list').innerHTML = '';
  attendeeCount = 0;
  addAttendee(true);
  setCountry('');
  syncContactToGuest1();
  showRSVPFormView();

  const label = document.getElementById('rsvp-submit-label');
  if (label) label.setAttribute('data-i18n', 'rsvp_submit');
  applyLang(lang);
}

// `userInitiated` separates someone pressing "Not you?" — who is asking to be
// identified and needs the search — from a lookup quietly failing, which
// should just go quiet.
function clearRecognition(userInitiated) {
  householdToken = null;
  householdPartySize = null;
  householdGuests = [];
  editToken = null;
  lsRemove('weddingHouseholdToken');
  lsRemove('weddingEditToken');
  resetRSVPForm();
  recognition = userInitiated === true ? { status: 'cleared', name: '', count: 0 } : null;
  renderBanner();
  if (userInitiated === true) {
    openRSVP();
    const input = document.getElementById('rsvp-find-input');
    if (input) input.focus();
  }
}

// ── Gift list ────────────────────────────────────
// The list is data, not markup: everything below renders whatever the feed
// returns, so adding a gift means adding a row to the sheet and nothing else.
//
// Two rules hold this together and both exist because the endpoint takes
// unauthenticated posts (see CLAUDE.md §9):
//
//   1. The page never computes a total. "montant_recu" arrives already
//      summed by the server from the contributions it has recorded. A total
//      worked out here would be a total anyone could set.
//   2. The page never sends a price. It sends a gift id and an amount; the
//      server reads the price from the sheet itself.
//
// GIFTS_ENDPOINT is left empty until the sheet is live; getGifts() then
// serves GIFTS_PREVIEW so the page can be designed and reviewed. Pointing it
// at the real feed is the only change needed.
// There is no build step, so there are no environment variables: the page
// works out for itself where it is running. A branch deploy on Netlify is
// served from staging--… or deploy-preview-N--…, and a file:// page is this
// laptop. Anywhere else is the real site.
//
// The point of doing it this way round is that the staging page is never
// given the live URL at all, so a test contribution cannot reach the real
// sheet however badly the rest of this behaves.
const IS_STAGING = location.protocol === 'file:' ||
                   /^(staging|deploy-preview)/.test(location.hostname);

// Empty until the Apps Script is deployed; getGifts() then serves
// GIFTS_PREVIEW so the page still renders. Paste the Web App URL here —
// the same one as RSVP_ENDPOINT if Code.gs is deployed once for both.
const GIFTS_ENDPOINT_LIVE = '';
const GIFTS_ENDPOINT_TEST = 'https://script.google.com/macros/s/AKfycbzLeTAK0kJt4uMAlmQR9BmiIXUHCYcLdFuK06XL9eO7AEQyuUbV9RXK3fXMrjfN3IU6/exec';
const GIFTS_ENDPOINT  = IS_STAGING ? GIFTS_ENDPOINT_TEST : GIFTS_ENDPOINT_LIVE;
const GIFTS_CACHE_KEY = 'weddingGiftsCache';
const GIFTS_CACHE_MS  = 3 * 60 * 1000;

// Stand-in data, shaped exactly like the sheet. Not real amounts.
const GIFTS_PREVIEW = {
  paiement: {
    beneficiaire: 'Eléonore & Hubert',
    iban:  'FR76 XXXX XXXX XXXX XXXX XXXX XXX',
    bic:   'XXXXXXXX',
    wero:  '+33 6 XX XX XX XX',
    paypal: ''
  },
  cadeaux: [
    { id:'G01', nom:'Une nuit à Crillon-le-Brave', description:'La chambre où tout a commencé, pour la première nuit de notre voyage.', categorie:'Voyage de noces', prix:320, montant_recu:320, image_url:'', statut:'finance' },
    { id:'G02', nom:'Deux jours dans le Luberon', description:'Marcher d\u2019un village perché à l\u2019autre, sans programme.', categorie:'Voyage de noces', prix:450, montant_recu:180, image_url:'', statut:'partiel' },
    { id:'G03', nom:'Un dîner chez un vigneron', description:'Une longue table, du Gigondas, et personne pour nous presser.', categorie:'Voyage de noces', prix:180, montant_recu:0, image_url:'', statut:'disponible' },
    { id:'G04', nom:'La table de la cuisine', description:'En chêne, assez grande pour que tout le monde tienne autour.', categorie:'La maison', prix:900, montant_recu:265, image_url:'', statut:'partiel' },
    { id:'G05', nom:'Une batterie de cuisine', description:'Celle qu\u2019on garde trente ans et qu\u2019on finit par léguer.', categorie:'La maison', prix:400, montant_recu:0, image_url:'', statut:'disponible' },
    { id:'G06', nom:'Le service de verres', description:'Pour les soirs où l\u2019on reçoit, et ceux où l\u2019on ne reçoit personne.', categorie:'La maison', prix:160, montant_recu:160, image_url:'', statut:'finance' },
    { id:'LIBRE', nom:'Cagnotte libre', description:'Si rien ne vous parle dans la liste, ceci rejoint le pot commun du voyage.', categorie:'', prix:0, montant_recu:540, image_url:'', statut:'libre' }
  ]
};

let giftData     = null;   // { paiement, cadeaux }
let giftFamily   = 'all';
let giftBudget   = 'all';
let giftChosen   = null;   // the gift being contributed to
let giftMethod   = 'virement';

function giftsT() { return T[lang] || T.en; }

function money(n) {
  // No decimals: every amount on the list is a round number of euros, and
  // "320,00 €" reads like an invoice rather than a present.
  return Math.round(Number(n) || 0).toLocaleString(
    lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'fr-FR') + ' €';
}

function getGifts() {
  const cached = ssGet(GIFTS_CACHE_KEY);
  if (cached) {
    try {
      const o = JSON.parse(cached);
      if (o && o.at && Date.now() - o.at < GIFTS_CACHE_MS) return Promise.resolve(o.data);
    } catch (e) { /* a bad cache is just a cache miss */ }
  }
  if (!GIFTS_ENDPOINT) return Promise.resolve(GIFTS_PREVIEW);
  return fetch(GIFTS_ENDPOINT, { method: 'POST', body: JSON.stringify({ action: 'listGifts' }) })
    .then(r => r.json())
    .then(data => {
      if (!data || !data.cadeaux) throw new Error('bad feed');
      ssSet(GIFTS_CACHE_KEY, JSON.stringify({ at: Date.now(), data: data }));
      return data;
    });
}

function initGifts() {
  const grid = document.getElementById('gifts-grid');
  if (!grid) return;
  getGifts()
    .then(data => { giftData = data; buildGiftFilters(); renderGifts(); })
    .catch(() => {
      const s = document.getElementById('gifts-status');
      if (s) { s.hidden = false; s.textContent = giftsT().gifts_failed; }
    });
  initGiftModal();
}

// Two filters, applied together. Budget is the one that actually matches
// how somebody uses a list this long: the question is "what can I give for
// about a hundred euros", not "show me the vases".
const GIFT_BUDGETS = [
  { key: 'all',  test: function () { return true; } },
  { key: 'b100', test: function (p) { return p > 0 && p <= 100; } },
  { key: 'b300', test: function (p) { return p > 100 && p <= 300; } },
  { key: 'b1000', test: function (p) { return p > 300 && p <= 1000; } },
  { key: 'bmax', test: function (p) { return p > 1000; } }
];

function buildGiftFilters() {
  const wrap = document.getElementById('gifts-filters');
  if (!wrap || !giftData) return;
  wrap.innerHTML = '';

  // Families present in the data, in the order they are first met, so the
  // row never shows a family nothing is filed under.
  const fams = [];
  giftData.cadeaux.forEach(g => {
    if (g.famille && g.prix > 0 && fams.indexOf(g.famille) === -1) fams.push(g.famille);
  });

  const row = function (labelKey, items, current, onPick) {
    const r = document.createElement('div');
    r.className = 'filter-row';
    const lab = document.createElement('span');
    lab.className = 'filter-label';
    lab.dataset.i18n = labelKey;
    lab.textContent = (giftsT()[labelKey] || '');
    r.appendChild(lab);
    items.forEach(it => {
      const b = document.createElement('button');
      b.className = 'filter-pill' + (it.key === current ? ' active' : '');
      b.textContent = it.label;
      b.addEventListener('click', () => {
        onPick(it.key);
        r.querySelectorAll('.filter-pill').forEach(o => o.classList.toggle('active', o === b));
        renderGifts();
      });
      r.appendChild(b);
    });
    wrap.appendChild(r);
  };

  if (fams.length > 1) {
    row('gifts_filter_cat',
        [{ key: 'all', label: giftsT().filter_all }].concat(fams.map(f => ({
          key: f, label: giftsT()['gifts_fam_' + f] || f
        }))),
        giftFamily, k => { giftFamily = k; });
  }
  row('gifts_filter_budget',
      GIFT_BUDGETS.map(b => ({
        key: b.key,
        label: b.key === 'all' ? giftsT().filter_all : giftsT()['gifts_' + b.key]
      })),
      giftBudget, k => { giftBudget = k; });

  wrap.hidden = false;
}

function renderGifts() {
  const grid = document.getElementById('gifts-grid');
  const status = document.getElementById('gifts-status');
  if (!grid || !giftData) return;
  if (status) status.hidden = true;
  grid.innerHTML = '';

  giftData.cadeaux.forEach(g => {
    // The free pot is never filtered out: it is an answer to "none of this
    // suits me", so hiding it behind a filter defeats it.
    const free = g.statut === 'libre' || !Number(g.prix);
    if (!free) {
      if (giftFamily !== 'all' && g.famille !== giftFamily) return;
      const band = GIFT_BUDGETS.filter(b => b.key === giftBudget)[0];
      if (band && !band.test(Number(g.prix) || 0)) return;
    }

    const recu = Number(g.montant_recu) || 0;
    const prix = Number(g.prix) || 0;
    const pct  = prix ? Math.min(100, Math.round((recu / prix) * 100)) : 0;
    const done = !free && prix > 0 && recu >= prix;

    const card = document.createElement('article');
    card.className = 'gift-card' + (free ? ' gift-card-free' : '') + (done ? ' gift-card-done' : '');

    if (!free) {
      const fig = document.createElement('div');
      fig.className = 'gift-figure';
      if (g.image_url) {
        const img = document.createElement('img');
        img.src = g.image_url; img.alt = ''; img.loading = 'lazy';
        fig.appendChild(img);
      } else {
        fig.classList.add('gift-figure-empty');
      }
      card.appendChild(fig);
    }

    const body = document.createElement('div');
    body.className = 'gift-body';

    const h = document.createElement('h3');
    h.className = 'gift-name';
    h.textContent = g.nom;
    body.appendChild(h);

    if (g.description) {
      const p = document.createElement('p');
      p.className = 'gift-desc';
      p.textContent = g.description;
      body.appendChild(p);
    }

    if (free) {
      const note = document.createElement('p');
      note.className = 'gift-free-total';
      note.textContent = giftsT().gifts_free_total.replace('{sum}', money(recu));
      body.appendChild(note);
    } else {
      const bar = document.createElement('div');
      bar.className = 'gift-bar';
      const fill = document.createElement('span');
      fill.className = 'gift-bar-fill';
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      body.appendChild(bar);

      const fig = document.createElement('p');
      fig.className = 'gift-figures';
      fig.textContent = done
        ? giftsT().gifts_funded
        : giftsT().gifts_of.replace('{a}', money(recu)).replace('{b}', money(prix));
      body.appendChild(fig);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-add gift-choose';
    btn.textContent = done ? giftsT().gifts_funded_btn
                           : free ? giftsT().gifts_free_btn : giftsT().gifts_choose;
    btn.disabled = done;
    btn.addEventListener('click', () => openGiftModal(g));
    body.appendChild(btn);

    card.appendChild(body);
    grid.appendChild(card);
  });
}

// ── Contributing to a gift ───────────────────────
function initGiftModal() {
  const overlay = document.getElementById('gift-overlay');
  if (!overlay) return;
  const close = document.getElementById('gift-close');
  if (close) close.addEventListener('click', closeGiftModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeGiftModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeGiftModal();
  });
  const declare = document.getElementById('gift-declare-btn');
  if (declare) declare.addEventListener('click', declareContribution);
}

function openGiftModal(gift) {
  giftChosen = gift;
  giftMethod = 'virement';
  const overlay = document.getElementById('gift-overlay');
  if (!overlay) return;

  document.getElementById('gift-form-view').style.display = '';
  document.getElementById('gift-success-view').style.display = 'none';
  const err = document.getElementById('gift-error');
  if (err) { err.hidden = true; err.textContent = ''; }

  const free = gift.statut === 'libre' || !Number(gift.prix);
  const prix = Number(gift.prix) || 0;
  const recu = Number(gift.montant_recu) || 0;
  const left = Math.max(0, prix - recu);

  const chosen = document.getElementById('gift-chosen');
  chosen.innerHTML = '';
  const n = document.createElement('div');
  n.className = 'gift-chosen-name';
  n.textContent = gift.nom;
  chosen.appendChild(n);
  if (!free) {
    const s = document.createElement('div');
    s.className = 'gift-chosen-sum';
    s.textContent = giftsT().gifts_of.replace('{a}', money(recu)).replace('{b}', money(prix));
    chosen.appendChild(s);
  }

  // Full remaining amount, or any amount. A gift already part-funded offers
  // what is left rather than its price, so two people cannot overshoot it.
  const choice = document.getElementById('gift-amount-choice');
  choice.innerHTML = '';
  const amountInput = document.getElementById('gift-amount');
  const freeWrap = document.getElementById('gift-free-wrap');

  if (!free && left > 0) {
    const opts = [
      { key: 'rest', label: giftsT().gifts_amount_rest.replace('{a}', money(left)), value: left },
      { key: 'free', label: giftsT().gifts_amount_free, value: null }
    ];
    opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gift-amount-opt' + (i === 0 ? ' active' : '');
      b.textContent = o.label;
      b.addEventListener('click', () => {
        choice.querySelectorAll('.gift-amount-opt').forEach(x => x.classList.toggle('active', x === b));
        if (o.value == null) { freeWrap.hidden = false; amountInput.value = ''; amountInput.focus(); }
        else { freeWrap.hidden = true; amountInput.value = o.value; }
        renderGiftPay();
      });
      choice.appendChild(b);
    });
    amountInput.value = left;
    amountInput.max = left;
    freeWrap.hidden = true;
  } else {
    amountInput.value = '';
    amountInput.removeAttribute('max');
    freeWrap.hidden = false;
  }
  amountInput.oninput = renderGiftPay;

  renderGiftMethods();
  renderGiftPay();

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const card = overlay.querySelector('.modal-card');
  if (card) card.scrollTop = 0;
}

function closeGiftModal() {
  const overlay = document.getElementById('gift-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Wero is offered because most French banks carry it and it settles as an
// instant transfer, which suits guests in France and Martinique. It is shown
// alongside the IBAN rather than instead of it: it is no use at all to the
// guests in the United States and Britain.
function renderGiftMethods() {
  const wrap = document.getElementById('gift-methods');
  const pay  = (giftData && giftData.paiement) || {};
  const methods = [{ key: 'virement', label: giftsT().gifts_pay_transfer }];
  if (pay.wero)   methods.push({ key: 'wero',   label: giftsT().gifts_pay_wero });
  if (pay.paypal) methods.push({ key: 'paypal', label: giftsT().gifts_pay_paypal });

  wrap.innerHTML = '';
  if (methods.length < 2) { wrap.hidden = true; giftMethod = methods[0].key; return; }
  wrap.hidden = false;
  methods.forEach(m => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gift-method' + (m.key === giftMethod ? ' active' : '');
    b.textContent = m.label;
    b.addEventListener('click', () => {
      giftMethod = m.key;
      wrap.querySelectorAll('.gift-method').forEach(x => x.classList.toggle('active', x === b));
      renderGiftPay();
    });
    wrap.appendChild(b);
  });
}

function giftReference() {
  // Shown so the guest can put it in the transfer. The server mints the real
  // one when the contribution is recorded; this is the same shape so the two
  // can be reconciled even if the guest pays before pressing the button.
  if (!giftChosen) return '';
  if (!giftChosen._ref) {
    const n = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    giftChosen._ref = 'EH-' + n;
  }
  return giftChosen._ref;
}

function renderGiftPay() {
  const panel = document.getElementById('gift-pay-panel');
  const pay   = (giftData && giftData.paiement) || {};
  if (!panel) return;
  const amount = Number(document.getElementById('gift-amount').value) || 0;
  const ref    = giftReference();
  panel.innerHTML = '';

  const rows = [];
  if (giftMethod === 'virement') {
    rows.push([giftsT().gifts_pay_name, pay.beneficiaire || '']);
    rows.push(['IBAN', pay.iban || '']);
    if (pay.bic) rows.push(['BIC', pay.bic]);
  } else if (giftMethod === 'wero') {
    rows.push([giftsT().gifts_pay_name, pay.beneficiaire || '']);
    rows.push(['Wero', pay.wero || '']);
  } else {
    rows.push(['PayPal', pay.paypal || '']);
  }
  if (amount > 0) rows.push([giftsT().gifts_pay_amount, money(amount)]);
  rows.push([giftsT().gifts_pay_ref, ref]);

  rows.forEach(([k, v]) => {
    const r = document.createElement('div');
    r.className = 'gift-pay-row';
    const a = document.createElement('span'); a.className = 'gift-pay-key';  a.textContent = k;
    const c = document.createElement('span'); c.className = 'gift-pay-val';  c.textContent = v;
    r.appendChild(a); r.appendChild(c);
    panel.appendChild(r);
  });

  const note = document.createElement('p');
  note.className = 'gift-pay-note';
  note.textContent = giftsT().gifts_pay_refnote.replace('{ref}', ref);
  panel.appendChild(note);
}

function declareContribution() {
  const err = document.getElementById('gift-error');
  const show = msg => { err.hidden = false; err.textContent = msg; };
  const amount = Number(document.getElementById('gift-amount').value) || 0;
  const name   = document.getElementById('gift-name').value.trim();
  const email  = document.getElementById('gift-email').value.trim();
  const msgTxt = document.getElementById('gift-message').value.trim();

  if (amount <= 0)                 return show(giftsT().gifts_err_amount);
  if (!name)                       return show(giftsT().gifts_err_name);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return show(giftsT().gifts_err_email);
  err.hidden = true;

  const btn = document.getElementById('gift-declare-btn');
  btn.disabled = true;
  btn.textContent = giftsT().gifts_declaring;

  // The price is deliberately not sent: the server reads it from the sheet.
  const payload = {
    action: 'addContribution',
    giftId: giftChosen.id,
    amount: amount,
    reference: giftReference(),
    method: giftMethod,
    name: name, email: email, message: msgTxt,
    household: lsGet('weddingHouseholdToken') || '',
    lang: lang
  };

  const done = ref => {
    ssSet(GIFTS_CACHE_KEY, '');                 // the list has moved on
    giftChosen.montant_recu = (Number(giftChosen.montant_recu) || 0) + amount;
    renderGifts();
    document.getElementById('gift-form-view').style.display = 'none';
    const ok = document.getElementById('gift-success-view');
    ok.style.display = '';
    document.getElementById('gift-success-message').textContent =
      giftsT().gifts_thanks_body.replace('{ref}', ref);
    btn.disabled = false;
    btn.textContent = giftsT().gifts_declare;
  };

  if (!GIFTS_ENDPOINT) { done(payload.reference); return; }

  fetch(GIFTS_ENDPOINT, { method: 'POST', body: JSON.stringify(payload) })
    .then(r => r.json())
    .then(res => {
      if (res && res.error) throw new Error(res.error);
      done((res && res.reference) || payload.reference);
    })
    .catch(() => {
      btn.disabled = false;
      btn.textContent = giftsT().gifts_declare;
      show(giftsT().gifts_err_send);
    });
}
