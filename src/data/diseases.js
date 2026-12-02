// Supported PlantVillage disease classes matching the TensorFlow.js MobileNetV2 training pipeline
export const SUPPORTED_DISEASE_CLASSES = [
  {
    index: 0,
    classKey: 'Pepper__bell___Bacterial_spot',
    crop: 'Pepper (Bell)',
    diseaseName: 'Bacterial Spot',
    isHealthy: false,
    severity: 'Moderate to High',
    description:
      'Bacterial spot is caused by Xanthomonas campestris pv. vesicatoria, producing water-soaked lesions on leaves and fruits during warm, humid conditions.',
    symptoms: [
      'Small, water-soaked circular spots on lower leaves that turn dark brown or black',
      'Yellow halo surrounding older lesions',
      'Raised, scabby spots on fruit surfaces and premature leaf drop',
    ],
    prevention: [
      'Use certified disease-free seeds and resistant varieties',
      'Avoid overhead watering and working in fields when foliage is wet',
      'Rotate away from pepper and tomato crops for at least 2–3 years',
    ],
    nextSteps: [
      'Remove heavily infected leaves and sanitize pruning tools',
      'Improve air circulation around plants',
      'Consult a local agricultural extension officer for region-approved bactericide guidance',
    ],
  },
  {
    index: 1,
    classKey: 'Pepper__bell___healthy',
    crop: 'Pepper (Bell)',
    diseaseName: 'Healthy',
    isHealthy: true,
    severity: 'None',
    description:
      'The pepper leaf shows uniform green coloration without necrotic spots, chlorotic halos, or fungal lesions.',
    symptoms: [
      'Uniform vibrant green leaf blade',
      'Intact leaf margins with no curling or water-soaked spots',
      'No visible fungal sporulation or bacterial lesions',
    ],
    prevention: [
      'Maintain consistent drip irrigation and balanced soil nutrition',
      'Inspect leaf undersides weekly for early pest or pathogen signs',
      'Keep surrounding weeds controlled',
    ],
    nextSteps: [
      'Continue regular crop monitoring and record observations',
      'Maintain scheduled irrigation and nutrient management',
    ],
  },
  {
    index: 2,
    classKey: 'Potato___Early_blight',
    crop: 'Potato',
    diseaseName: 'Early Blight',
    isHealthy: false,
    severity: 'Moderate',
    description:
      'Early blight, caused by the fungus Alternaria solani, typically affects older lower foliage first and progresses upward under warm, alternating wet-dry conditions.',
    symptoms: [
      'Dark brown to black circular lesions with concentric "target-board" rings',
      'Yellowing tissue surrounding the lesions',
      'Premature senescence of lower leaves reducing tuber bulking',
    ],
    prevention: [
      'Plant certified disease-free seed tubers and practice 3-year crop rotation',
      'Maintain adequate nitrogen and potassium fertility to reduce plant stress',
      'Avoid prolonged leaf wetness from late-evening overhead irrigation',
    ],
    nextSteps: [
      'Remove and destroy severely affected lower leaves',
      'Monitor neighboring plants for concentric ring lesions',
      'Seek local agronomy advice if lesions spread rapidly toward upper canopy',
    ],
  },
  {
    index: 3,
    classKey: 'Potato___Late_blight',
    crop: 'Potato',
    diseaseName: 'Late Blight',
    isHealthy: false,
    severity: 'High',
    description:
      'Late blight is caused by the oomycete Phytophthora infestans and can spread rapidly in cool, wet, high-humidity weather, threatening both foliage and tubers.',
    symptoms: [
      'Irregular pale-green to dark water-soaked blotches on leaf tips and margins',
      'White cottony mold growth on the underside of leaves in humid mornings',
      'Rapid browning, shriveling, and characteristic musty odor in severe outbreaks',
    ],
    prevention: [
      'Use resistant cultivars and certified disease-free seed tubers',
      'Destroy volunteer potato plants and cull piles',
      'Ensure good field drainage and avoid dense canopy crowding',
    ],
    nextSteps: [
      'Isolate or remove infected plants immediately to limit spore spread',
      'Avoid harvesting tubers while infected foliage is still green',
      'Contact a local plant pathology or agricultural extension service promptly',
    ],
  },
  {
    index: 4,
    classKey: 'Potato___healthy',
    crop: 'Potato',
    diseaseName: 'Healthy',
    isHealthy: true,
    severity: 'None',
    description:
      'The potato foliage appears healthy with normal leaf structure and no visible blight lesions or chlorosis.',
    symptoms: [
      'Even green leaf coloration across leaflets',
      'No concentric rings or water-soaked blotches',
      'Firm, turgid foliage structure',
    ],
    prevention: [
      'Keep ridges well-earthed and well-drained',
      'Continue regular scouting during cool, humid weather windows',
    ],
    nextSteps: [
      'Maintain balanced soil moisture during tuber bulking',
      'Log periodic observations in Crop Monitoring',
    ],
  },
  {
    index: 5,
    classKey: 'Tomato_Early_blight',
    crop: 'Tomato',
    diseaseName: 'Early Blight',
    isHealthy: false,
    severity: 'Moderate',
    description:
      'Caused by Alternaria solani, tomato early blight produces characteristic target-like lesions on older leaves and can also affect stems and fruit.',
    symptoms: [
      'Brown-black spots with concentric rings on older lower leaves',
      'Leaf yellowing and premature defoliation from the bottom up',
      'Dark sunken lesions near the stem end of fruits in advanced stages',
    ],
    prevention: [
      'Stake or trellis tomato plants and mulch soil to prevent soil splash',
      'Water at the soil base rather than wetting foliage',
      'Rotate out of solanaceous crops for 2–3 seasons',
    ],
    nextSteps: [
      'Prune affected lower leaves cleanly and dispose away from the garden/field',
      'Apply organic mulch around the plant base',
      'Consult local extension guidelines for approved management options',
    ],
  },
  {
    index: 6,
    classKey: 'Tomato_Late_blight',
    crop: 'Tomato',
    diseaseName: 'Late Blight',
    isHealthy: false,
    severity: 'High',
    description:
      'Tomato late blight (Phytophthora infestans) is an aggressive oomycete disease favored by cool, wet weather that can destroy foliage and fruit quickly.',
    symptoms: [
      'Large, irregular greenish-black water-soaked patches on leaves and stems',
      'White downy growth on leaf undersides during humid conditions',
      'Firm, dark-brown greasy blotches on green or ripe fruits',
    ],
    prevention: [
      'Provide wide plant spacing for rapid leaf drying',
      'Avoid overhead irrigation and remove volunteer tomato/potato plants',
      'Grow tolerant or resistant tomato varieties where available',
    ],
    nextSteps: [
      'Remove and bag severely infected plants—do not compost infected material',
      'Monitor nearby solanaceous crops daily during humid weather',
      'Reach out to a local agricultural specialist for rapid verification',
    ],
  },
  {
    index: 7,
    classKey: 'Tomato_Leaf_Mold',
    crop: 'Tomato',
    diseaseName: 'Leaf Mold',
    isHealthy: false,
    severity: 'Moderate',
    description:
      'Tomato leaf mold, caused by Passalora fulva, is common in greenhouses and high-humidity environments with poor ventilation.',
    symptoms: [
      'Pale green or yellowish diffuse spots on the upper leaf surface',
      'Olive-green to velvety purplish-brown mold patches on the corresponding leaf underside',
      'Leaves curl, wither, and drop prematurely in severe infections',
    ],
    prevention: [
      'Increase ventilation and reduce relative humidity below 85% in protected cultivation',
      'Space plants adequately and prune excess suckers',
      'Sanitize greenhouse structures between crop cycles',
    ],
    nextSteps: [
      'Improve airflow and avoid wetting leaves during irrigation',
      'Remove heavily sporulating lower leaves carefully',
      'Inspect upper canopy weekly for new yellow blotches',
    ],
  },
  {
    index: 8,
    classKey: 'Tomato_Septoria_leaf_spot',
    crop: 'Tomato',
    diseaseName: 'Septoria Leaf Spot',
    isHealthy: false,
    severity: 'Moderate',
    description:
      'Caused by Septoria lycopersici, this fungal disease creates numerous small circular spots on lower tomato leaves after warm, wet weather.',
    symptoms: [
      'Numerous small (2–3 mm) circular spots with dark brown borders and tan/gray centers',
      'Tiny black fruiting bodies (pycnidia) visible in spot centers under close inspection',
      'Progressive yellowing and shedding of lower foliage',
    ],
    prevention: [
      'Mulch around plants and avoid splashing soil onto leaves',
      'Remove crop debris thoroughly at the end of the season',
      'Rotate with non-solanaceous crops',
    ],
    nextSteps: [
      'Trim off infected lower leaves using disinfected shears',
      'Switch to base/drip watering if using overhead sprinklers',
      'Monitor remaining foliage after rain events',
    ],
  },
  {
    index: 9,
    classKey: 'Tomato_healthy',
    crop: 'Tomato',
    diseaseName: 'Healthy',
    isHealthy: true,
    severity: 'None',
    description:
      'The tomato leaf is healthy with uniform green pigmentation and no signs of blight, mold, or septoria spotting.',
    symptoms: [
      'Healthy green lamina and intact veins',
      'Absence of necrotic spots, halos, or underside mold',
      'Normal leaf turgor and structure',
    ],
    prevention: [
      'Continue base watering, mulching, and proper plant spacing',
      'Scout lower leaves regularly during humid periods',
    ],
    nextSteps: [
      'Maintain balanced NPK + calcium nutrition',
      'Save observation to track plant health over time',
    ],
  },
];

export const CLASS_MAP_BY_KEY = Object.fromEntries(
  SUPPORTED_DISEASE_CLASSES.map((item) => [item.classKey, item])
);
