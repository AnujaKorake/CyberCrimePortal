import React from 'react';

const EmergencyContacts = ({ modal }) => {
    return (
        <div className={`p-4 ${modal ? 'modal-content' : ''}`}>
            <h2>Emergency Contacts</h2>
            <ul>
                <li>🚨 Police: 100</li>
                <li>🔥 Fire Brigade: 101</li>
                <li>🏥 Ambulance: 102</li>
                <li>📞 Cyber Crime Helpline: 155260</li>
            </ul>
        </div>
    );
};

export default EmergencyContacts;
