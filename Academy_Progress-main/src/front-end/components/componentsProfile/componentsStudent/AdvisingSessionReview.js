import { useState } from 'react';

function AdvisingSessionReview({ studentId, advisorId }) {
  const [review, setReview] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setMessage('');
    setIsSuccess(false);
    if (!review.trim()) {
      setMessage('Please write a review.');
      return;
    }
      try {
          setLoading(true);
          console.log('Student MongoDB ID:', studentId);
      const response = await fetch('http://localhost:5001/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          review,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || 'Failed to submit review.');
      setIsSuccess(true);
      setMessage('✅ Review submitted successfully!');
      setReview('');
      } catch (error) {
          
      console.error('Review submission error:', error);
      setIsSuccess(false);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="advising-session-review">
      <h2>Advising Session Review</h2>
      <h4>Write your review for the advising session:</h4>
      <textarea
        className="advising-review"
        placeholder="Write your review here..."
        rows="5"
        cols="50"
        value={review}
        onChange={(e) => setReview(e.target.value)}
      ></textarea>
      <button
        className="submit-button"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
      {message && (
        <p className={isSuccess ? 'success-message' : 'error-message'}>
          {message}
        </p>
      )}
    </div>
  );
}
export default AdvisingSessionReview;
