// filepath: /home/aathik/Desktop/EverestX/tms-frontend/host/src/services/authApiClient.js
import axios from 'axios';

const authApiClient = axios.create({
    baseURL: 'https://api.auth.tms.evxtest.monster',
    headers: {
        'Content-Type': 'application/json',
    },
});

export default authApiClient;