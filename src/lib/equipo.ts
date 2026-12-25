export type Area = "direccion" | "administracion" | "tecnica";

export type Foto = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Persona = {
  nombre: string | null;
  /** Cargo publicado, tal como lo escribió el cliente. */
  cargo: string;
  /** Presentación. El texto del cliente, sin añadidos ni recortes. */
  bio?: string;
  area: Area;
  foto: Foto;
};

/** Dirección y administración: las cuatro personas con nombre y cargo. */
export const direccion: Persona[] = [
  {
    nombre: "Danny Zafrani",
    cargo: "Chief Operating Officer",
    bio: "Encabeza la visión estratégica y la dirección general de Hidrotecnos. Su enfoque está en consolidar la compañía como el referente indiscutible en soluciones de purificación de agua sin garrafones en Panamá. Define objetivos estratégicos y oportunidades que aseguran que Hidrotecnos supere continuamente sus metas. Cuenta con más de 15 años de experiencia en la industria de purificación de agua.",
    area: "direccion",
    foto: {
      src: "/images/equipo/danny-zafrani.webp",
      alt: "Danny Zafrani, Chief Operating Officer de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Raymar Pernalete",
    cargo: "Chief Administrative Officer",
    bio: "Ray se unió a Hidrotecnos en 2020 para liderar la gerencia administrativa, aportando más de dos décadas de sólida experiencia en gestión estratégica y operativa. Altamente orientada al detalle y con excelentes habilidades de organización, es el pilar administrativo y de coordinación interna que mantiene toda la maquinaria de Hidrotecnos funcionando en perfectas condiciones.",
    area: "direccion",
    foto: {
      src: "/images/equipo/office-manager.webp",
      alt: "Raymar Pernalete, Chief Administrative Officer de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Fernanda Rodriguez",
    cargo: "Operations & Customer Experience Specialist",
    bio: "Lidera la atención al cliente y la coordinación operativa para garantizar instalaciones y mantenimientos impecables. Su enfoque combina la resolución efectiva de consultas técnicas con una atención detallada que supera las expectativas en cada interacción, impulsando la excelencia operativa y manteniendo una alta satisfacción y fidelidad en nuestra comunidad de usuarios.",
    area: "administracion",
    foto: {
      src: "/images/equipo/fernanda-rodriguez.webp",
      alt: "Fernanda Rodriguez, Operations & Customer Experience Specialist de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Rita Chirinos",
    cargo: "Collections & Billing Specialist",
    bio: "Dirige la estrategia de gestión financiera de cuentas y la retención de clientes. Aporta un perfil altamente estructurado y orientado al detalle para optimizar los ciclos de facturación, asegurar la salud de la cartera y blindar una relación de valor a largo plazo, manteniendo siempre un estándar de comunicación cercano, positivo, profesional y de primer nivel.",
    area: "administracion",
    foto: {
      src: "/images/equipo/rita.webp",
      alt: "Rita Chirinos, Collections & Billing Specialist de Hidrotecnos",
      width: 414,
      height: 518,
    },
  },
];

export const tecnicos: Persona[] = [
  {
    nombre: "Leidys Rodriguez",
    cargo: "Lead Field Operations Supervisor",
    bio: "Al frente de las operaciones en campo, dirige y potencia el rendimiento del equipo técnico para asegurar que cada proyecto, instalación y servicio cumpla con especificaciones técnicas de calidad. Su supervisión y liderazgo garantiza la precisión operativa y respalda la promesa de confiabilidad y excelencia que entregamos en cada hogar y empresa.",
    area: "tecnica",
    foto: {
      src: "/images/equipo/leidys-rodriguez.webp",
      alt: "Leidys Rodriguez, Lead Field Operations Supervisor de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Diego Avila",
    cargo: "Field Service Technician Senior",
    bio: "Técnico especialista senior en instalación de sistemas avanzados de purificación residencial y comercial. Con una sólida trayectoria técnica especializada en diagnóstico y resolución de incidencias, asegura que cada equipo opere con un excelente rendimiento, garantizando un flujo de agua pura óptimo y sin interrupciones.",
    area: "tecnica",
    foto: {
      src: "/images/equipo/diego-avila.webp",
      alt: "Diego Avila, Field Service Technician Senior de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Angel Rocero",
    cargo: "Field Service Technician",
    bio: "Técnico de servicio en campo encargado de la ejecución impecable de instalaciones, mantenimientos y asistencias. Su trabajo garantiza que cada sistema de purificación opere a su mejor capacidad, entregando agua pura y un servicio confiable de forma puntual en cada hogar y empresa.",
    area: "tecnica",
    foto: {
      src: "/images/equipo/angel-rocero.webp",
      alt: "Angel Rocero, Field Service Technician de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Luis Veliz",
    cargo: "Field Service Technician",
    bio: "Especialista en campo altamente calificado en la implementación y mantenimientos preventivos y correctivos de sistemas de purificación. Su labor técnica garantiza que cada equipo opere a su mejor y máximo rendimiento, entregando agua pura de forma puntual, eficiente y con un estándar de servicio impecable.",
    area: "tecnica",
    foto: {
      src: "/images/equipo/luis-veliz.webp",
      alt: "Luis Veliz, Field Service Technician de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
  {
    nombre: "Ruben Borges",
    cargo: "Field Service Technician",
    bio: "Experto en el mantenimiento preventivo y la optimización de ciclos de vida de equipos de filtración. Su enfoque metódico y riguroso en la sustitución de componentes y sanitización garantiza la máxima durabilidad y eficiencia molecular de cada sistema instalado en residencias y oficinas.",
    area: "tecnica",
    foto: {
      src: "/images/equipo/ruben-borges.webp",
      alt: "Ruben Borges, Field Service Technician de Hidrotecnos",
      width: 800,
      height: 1000,
    },
  },
];

/** Todos los que tienen retrato, para el schema y para contar cuántos son. */
export const equipo: Persona[] = [...direccion, ...tecnicos];

export const bloqueSuelto: string[] = [
  "Encargada de la dirección de operaciones y la experiencia del cliente. Su liderazgo garantiza que cada protocolo de instalación y mantenimiento se ejecute bajo los más altos estándares de calidad. Combina una sólida visión analítica con una gestión orientada a superar las expectativas, impulsando la excelencia operativa y la máxima satisfacción en nuestra comunidad de usuarios.",
  "",
  "Tecnico de Servicio",
  "",
  "impulsando la innovación en la experiencia del cliente y la excelencia operativa.",
  "has led service operations",
  "enchance customer experience. Advance operational excelence.",
  "identifying opportunities to educate customers and recommend Brio products that meet their needs.",
  "detail-oriented",
  "effective communicator who is comfortable managing a high volume of customer interactions",
  "Resolve customer concerns with a strong focus on customer satisfaction and retention",
  "Collaborate with internal teams to ensure smooth resolution of customer issues",
  "Highly detail-oriented with strong organizational and follow-up skills",
  "Comfortable multitasking and managing multiple priorities",
];
