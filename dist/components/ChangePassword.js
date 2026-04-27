"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ChangePassword;
const react_1 = require("react");
function ChangePassword() {
    const [oldPassword, setOldPassword] = (0, react_1.useState)("");
    const [newPassword, setNewPassword] = (0, react_1.useState)("");
    const [message, setMessage] = (0, react_1.useState)("");
    const submit = async () => {
        setMessage("");
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:4000/api/users/change-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ oldPassword, newPassword })
        });
        const data = await res.json();
        if (res.ok)
            setMessage("Şifrə uğurla yeniləndi");
        else
            setMessage(data.error || "Xəta baş verdi");
    };
    return (<div className="max-w-md mx-auto bg-white p-6 shadow rounded-xl">
      <h2 className="text-xl font-bold mb-4">Şifrəni dəyiş</h2>

      <input type="password" placeholder="Köhnə şifrə" className="w-full border p-3 rounded mb-3" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)}/>

      <input type="password" placeholder="Yeni şifrə" className="w-full border p-3 rounded mb-3" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}/>

      {message && <p className="text-sm mt-2">{message}</p>}

      <button onClick={submit} className="w-full bg-blue-600 text-white p-3 rounded mt-4">
        Dəyiş
      </button>
    </div>);
}
