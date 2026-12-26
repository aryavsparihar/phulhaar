import {redirect} from 'react-router';

/** One address for the whole gallery: its kinds are tabs there, not a list of collections. */
export const loader = () => redirect('/collections/all', 301);
