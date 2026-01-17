import { useEffect, useState } from "react";

const useFakeNotifications = (intervalTime = 5000) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newNotification = {
        id: Date.now(), // unique id
        message: "New notification " + new Date().toLocaleTimeString(),
      };
      setNotifications((prev) => [newNotification, ...prev]);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [intervalTime]);

  return notifications;
}

export default useFakeNotifications;