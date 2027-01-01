export const site = {
  name: 'Epicserve',
  legalName: '',
  founder: 'Brent O’Connor',
  email: 'brent@epicserve.com',
  github: 'https://github.com/epicserve',
  djangoBaseSite: 'https://github.com/epicserve/django-base-site',
};

interface Product {
  name: string;
  url: string;
  description: string;
  logo: string;
  darkLogo: string;
  artwork: string;
  background: string;
  darkBackground: string;
}

export const products: Product[] = [{
  name: 'Pager Hound',
  url: 'https://pagerhound.com/',
  description: 'On-call scheduling and paging for small teams.',
  logo: '/pager-hound/logo.svg',
  darkLogo: '/pager-hound/logo-on-dark.svg',
  artwork: '/pager-hound/landscape.svg',
  background: '#e1f7fa',
  darkBackground: '#0b2a38',
}];
