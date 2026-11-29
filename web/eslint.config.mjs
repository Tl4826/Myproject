import nextVitals from 'eslint-config-next/core-web-vitals';

export default [
    ...nextVitals,
    {
        rules: {
            // Existing components synchronize browser and device state in effects.
            'react-hooks/set-state-in-effect': 'warn',
        },
    },
];
