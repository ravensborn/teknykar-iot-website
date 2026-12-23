// The first content of the parts staff manage in the admin. Packages and partners come from the old site.

export const packages = [
  {
    name: 'Starter',
    summary: 'For a first project or a single site.',
    monthlyPrice: 99.99,
    features: ['5 IoT sensors', 'Basic connectivity', 'Web and mobile applications'],
  },
  {
    name: 'Standard',
    summary: 'For several rooms, machines or sites.',
    monthlyPrice: 199.99,
    features: ['15 IoT sensors', 'Advanced connectivity', 'Web and mobile applications', 'Enhanced analytics'],
  },
  {
    name: 'Premium',
    summary: 'For organisations with many sites or special requirements.',
    monthlyPrice: null,
    features: ['Unlimited IoT sensors', 'Enterprise-grade connectivity', 'Web and mobile applications', 'Dashboards and reports made for you'],
  },
]

export const partners = [
  { name: 'Milesight', logo: 'milesight.png', website: 'https://www.milesight.com/' },
  { name: 'Teltonika', logo: 'teltonika.png', website: 'https://teltonika.com/' },
  { name: 'Seeed Studio', logo: 'seeed.jpg', website: 'https://www.seeedstudio.com/' },
  { name: 'Netvox', logo: 'netvox.jpg', website: 'http://www.netvox.com.tw' },
  { name: 'Tektelic', logo: 'tektelic.jpg', website: 'https://tektelic.com/' },
  { name: 'Dragino', logo: 'dragino.png', website: 'https://www.dragino.com/' },
  { name: 'Browan', logo: 'browan.png', website: 'https://www.browan.com/' },
  { name: 'Planet Technology', logo: 'planet.jpg', website: 'https://planet.com.tw/' },
  { name: 'Itelite', logo: 'itelite.png', website: 'https://itelite.net' },
  { name: 'Asiacell', logo: 'asiacell.png', website: 'https://asiacell.com/' },
  { name: 'InfinitiGPS', logo: 'infinitigps.png', website: 'https://infinitigps.com/' },
  { name: 'Everything IoT', logo: 'everythingiot.png', website: 'https://everythingiot.net' },
  { name: 'Time Net', logo: 'timenet.png', website: 'https://time-net.net/' },
]

export const faq = [
  {
    question: 'What does Teknykar do?',
    answer:
      'We plan, install and support Internet of Things systems. That covers the sensors, the network that carries their readings, and the platform where you see them. You can ask us for one part or for the whole system.',
  },
  {
    question: 'Can I start with one site or a few sensors?',
    answer:
      'Yes, and we recommend it. A small trial shows whether the readings are useful and whether the signal reaches every corner before you spend more. The Starter package covers five sensors.',
  },
  {
    question: 'Do the sensors need Wi-Fi or a power socket?',
    answer:
      'Many do not. LoRaWAN sensors run on batteries that can last for years and send their readings by radio to a gateway. Only the gateway needs power and an internet connection.',
  },
  {
    question: 'How far does LoRaWAN reach?',
    answer:
      'Several kilometres in open country, and less in a city or inside thick-walled buildings. The real distance depends on the site, so we test coverage there before we choose where gateways go.',
  },
  {
    question: 'What happens when the internet goes down?',
    answer:
      'That depends on the devices. Some sensors and gateways store readings and send them when the connection returns; others do not. If gaps in the record are a problem for you, tell us early and we will choose hardware that stores data.',
  },
  {
    question: 'Can I use sensors I already have?',
    answer: 'Often, yes. If a device uses LoRaWAN or another open protocol, we can usually connect it. Send us the make and model and we will check.',
  },
  {
    question: 'Can I see my data on a phone?',
    answer: 'Yes. The Teknykar mobile application shows readings and alerts, and the web application shows the same data on a computer.',
  },
  {
    question: 'Can I buy sensors on this website?',
    answer: 'No. Write to us for a complete project. For single devices, visit the online store of our partner Everything IoT at everythingiot.net.',
  },
]

// `cover` is a picture under public/images. A text that starts with "## " is a heading.
export const articles = [
  {
    slug: 'planning-your-first-iot-project',
    title: 'How to plan your first IoT project',
    summary: 'Five questions to answer before you buy a single sensor, and why the first one is not about technology.',
    cover: 'services/consulting.webp',
    publishedAt: '2026-12-22T08:00:00.000Z',
    content: [
      'It is tempting to begin an IoT project by choosing a sensor. It is better to begin with a problem that costs you money or sleep, because that decides everything else.',
      '## 1. What will you do with the reading?',
      'Finish this sentence: "When the reading shows X, we will do Y." If nobody can say what Y is, the sensor will not help. "When the cold room passes 5 °C, the night guard calls the technician" is a project. "We want to monitor the cold room" is not one yet.',
      '## 2. How often do you need it?',
      'A water tank changes slowly, so a reading every half hour is enough. A pump that can fail in minutes needs more. Frequent readings use more battery and more network capacity, so ask only for what you will use.',
      '## 3. What is the place like?',
      'Note the heat, dust, water, thick walls and distance to the nearest power socket. A sensor made for an office will not survive a summer on a roof. These notes decide the hardware more than any brochure does.',
      '## 4. Who will look after it?',
      'Batteries run out and staff change. Name one person who is responsible for the system and one who can stand in for them, and train both.',
      '## 5. How will you know it worked?',
      'Pick one number before you start, such as spoiled stock per month or hours spent on manual rounds. Run a small trial for a month or two, compare the number, and then decide about the other sites.',
    ],
  },
  {
    slug: 'lorawan-wifi-or-mobile-network',
    title: 'LoRaWAN, Wi-Fi or mobile: which network suits your sensors?',
    summary: 'Each network is good at something different. Distance, power and the amount of data usually settle the choice.',
    cover: 'services/connectivity.webp',
    publishedAt: '2026-12-15T08:00:00.000Z',
    content: [
      'Sensors can reach the internet in several ways, and no single one is best everywhere. Three facts about your site usually point to the answer: how far the sensors are, whether they have power, and how much they need to send.',
      '## LoRaWAN: far away, on a battery',
      'LoRaWAN sends small messages over long distances with very little energy. One gateway can serve hundreds of sensors across a farm, a factory or a city district, and a sensor can run for years on its battery. It is made for small readings such as temperature, level or a meter count. It is not made for pictures, sound or second-by-second data.',
      '## Wi-Fi: nearby, with power',
      'Wi-Fi carries far more data and is already in most buildings. It also uses more energy and covers a shorter distance. It suits cameras, screens and devices that are plugged in. Keep them on a separate network from office computers.',
      '## Mobile: on the move, or on its own',
      'A device with a SIM card works wherever there is mobile coverage, so it suits vehicles and single remote sites. Each device then needs its own SIM card and data plan, which adds up when there are many of them.',
      '## Mixing them is normal',
      'A common design uses LoRaWAN between the sensors and a gateway, and the mobile network between the gateway and the internet. Dozens of sensors then share one SIM card.',
    ],
  },
  {
    slug: 'alerts-people-do-not-ignore',
    title: 'How to set alerts that people do not ignore',
    summary: 'An alert that goes off every night soon gets muted. Here is how to keep the important one from being missed.',
    cover: 'why/performance.webp',
    publishedAt: '2026-12-08T08:00:00.000Z',
    content: [
      'The first week after a monitoring system goes live is usually noisy. A fridge door opens, the temperature rises for two minutes and five phones ring. By the second week everyone has muted the app. The system works, but nobody is listening.',
      '## Add a delay',
      'Most readings go out of range for a moment and come back. Ask the system to wait: "above 5 °C for 15 minutes" means something, while "above 5 °C" often does not.',
      '## Send it to one person first',
      'When an alert goes to everyone, each person assumes that someone else is dealing with it. Send it to whoever is on duty. If nobody reacts within a set time, send it to the next person.',
      '## Say what to do',
      '"Sensor 14 high" helps nobody at three in the morning. "Cold room 2 is at 7 °C. Check the door, then call the technician" does.',
      '## Watch for silence',
      'A sensor with a flat battery sends no alarm at all. Set an alert for devices that have stopped reporting, because no news is not always good news.',
      '## Review after a month',
      'Look at every alert from the first month and ask whether someone acted on it. If not, change the limit or remove the alert.',
    ],
  },
]
