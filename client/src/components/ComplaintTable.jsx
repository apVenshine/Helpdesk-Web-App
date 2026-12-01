import ComplaintRow from "./ComplaintRow.jsx";
import ComplaintCard from "./ComplaintCard.jsx";

export default function ComplaintTable({ complaints, onDeleteClick }) {
  return (
    <div className="table-card">
      <div className="desktop-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Category</th>
              <th scope="col">Resident</th>
              <th scope="col">Assigned Staff</th>
              <th scope="col">Incident Date</th>
              <th scope="col">Submitted</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((complaint) => (
              <ComplaintRow
                key={complaint.complaint_id}
                complaint={complaint}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="card-list">
        {complaints.map((complaint) => (
          <ComplaintCard
            key={complaint.complaint_id}
            complaint={complaint}
            onDeleteClick={onDeleteClick}
          />
        ))}
      </div>
    </div>
  );
}
