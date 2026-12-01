import { useState } from 'react';

function AdvisorInfo({ advisor }) {
  const [picture, setPicture] = useState(advisor.profilePicture);

  function handlePictureChange(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const imageUrl = URL.createObjectURL(file);
      setPicture(imageUrl);
    }
  }

  return (
    <section className="student-card">
      {picture ? (
        <img src={picture} alt="Profile" />
      ) : (
        <div className="placeholder-image">No Profile Picture</div>
      )}

      <input
        type="file"
        id="advisor-picture-upload"
        accept="image/*"
        hidden
        onChange={handlePictureChange}
      />

      <label htmlFor="advisor-picture-upload" className="edit-button">
        {picture ? 'Change Picture' : 'Add Picture'}
      </label>

      <h2>{advisor.name}</h2>

      <ul>
        <li>Role: {advisor.role}</li>
        <li>ID: {advisor.id}</li>
        <li>Department: {advisor.department}</li>
        <li>Email: {advisor.email}</li>
      </ul>
    </section>
  );
}

export default AdvisorInfo;
