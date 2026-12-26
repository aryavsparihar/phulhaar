import {redirect} from 'react-router';

/** The gallery's stories have one home, the Journal. */
export const loader = () => redirect('/journal', 301);
