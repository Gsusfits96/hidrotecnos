/**
 * Los sellos de certificación que el cliente muestra.
 *
 * Viven aquí y no dentro de un componente porque salen en tres sitios (el
 * héroe, la franja de confianza y la página de calidad) y tres listas de lo
 * mismo acaban divergiendo.
 *
 * Sobre los nombres: durante buena parte del proyecto se dejaron sin texto
 * porque en el volcado de WordPress solo estaban las imágenes. Al abrirlas una
 * por una resulta que **el nombre está dentro del propio sello**, dibujado como
 * parte del logotipo. Nombrarlas no es interpretar nada: es leer lo que la
 * imagen dice. Lo que sigue sin saberse es la entidad emisora y el número de
 * certificado de cada una, y por eso no se inventan.
 *
 * Los cinco archivos son azul sobre fondo transparente: se midió el canal alfa
 * de cada uno y entre el 55% y el 71% de sus píxeles son transparentes. Eso es
 * lo que permite mostrarlos directamente sobre la fotografía del héroe, sin la
 * ficha blanca que llevaban antes y que los recortaba del fondo.
 */

export type Sello = {
  src: string;
  width: number;
  height: number;
  /** Nombre legible, tal como aparece dentro del propio sello. */
  nombre: string;
  /** Texto alternativo: qué se ve, no una certificación que no se ha verificado. */
  alt: string;
};

export const sellos: Sello[] = [
  {
    src: "/images/logo-01.webp",
    width: 121,
    height: 123,
    nombre: "NSF",
    alt: "Sello NSF",
  },
  {
    src: "/images/logo-02.webp",
    width: 121,
    height: 123,
    nombre: "UL",
    alt: "Sello UL",
  },
  {
    src: "/images/logo-03.webp",
    width: 206,
    height: 76,
    nombre: "Water Quality Association",
    alt: "Sello de Water Quality Association",
  },
  {
    src: "/images/logo-04.webp",
    width: 121,
    height: 123,
    nombre: "CE",
    alt: "Sello CE",
  },
  {
    src: "/images/logo-05.webp",
    width: 121,
    height: 123,
    nombre: "ISO 9001",
    alt: "Sello ISO 9001",
  },
];
