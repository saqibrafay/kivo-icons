import svg from '../../../brand/logo.svg?raw';

// brand/logo.svg stays the only copy of the drawing. Here it takes the color of the surface it sits on.
const html = svg.replace(/fill="#[0-9a-f]{6}"/g, 'fill="currentColor"').replace('role="img" aria-label="Kivo Icons"', 'aria-hidden="true"');

export const Logo = () => <span className="logo"><span className="sr-only">Kivo Icons</span><span dangerouslySetInnerHTML={{ __html: html }} /></span>;
