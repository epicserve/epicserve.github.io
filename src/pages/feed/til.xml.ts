import type { APIRoute } from 'astro';
import { atom } from '../../feed';

export const GET: APIRoute = ({ site }) => atom(site!, 'til');
