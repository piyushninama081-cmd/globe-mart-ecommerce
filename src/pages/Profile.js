import React from 'react';

function Profile({ cartCount }) {
  return (
    <div className="page-container narrow">
      <h1>My Profile</h1>
      <div className="profile-card">
        <p>
          <strong>Account Status:</strong> Active Customer
        </p>
        <p>
          <strong>Items Currently in Cart:</strong> {cartCount}
        </p>
      </div>
    </div>
  );
}

export default Profile;
