const ROOMS = ['Sala 1', 'Sala 2', 'Sala 3'];

export const RoomList = () => (
  <ul id="rooms">
    {ROOMS.map(room => (
      <li key={room} className="room">
        {room}
      </li>
    ))}
  </ul>
);
