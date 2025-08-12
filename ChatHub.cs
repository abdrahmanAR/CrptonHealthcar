using Microsoft.AspNetCore.SignalR;
using System.Threading.Tasks;

namespace YourProject.Hubs
{
    public class ChatHub : Hub
    {
        private readonly IMessageService _messageService;
        private readonly IUserService _userService;

        public ChatHub(IMessageService messageService, IUserService userService)
        {
            _messageService = messageService;
            _userService = userService;
        }

        // انضمام المستخدم إلى مجموعة خاصة به
        public async Task JoinUserGroup(string userId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
        }

        // إرسال رسالة
        public async Task SendMessage(ChatMessageDto message)
        {
            // حفظ الرسالة في قاعدة البيانات
            var savedMessage = await _messageService.SaveMessageAsync(message);
            
            // إرسال الرسالة للمستقبل
            await Clients.Group($"user_{message.ReceiverId}").SendAsync("ReceiveMessage", savedMessage);
            
            // تحديث حالة الرسالة
            await Clients.Caller.SendAsync("MessageStatusChanged", savedMessage.Id, "sent");
        }

        // تحديث حالة الرسالة (مقروءة)
        public async Task MarkMessageAsRead(string messageId)
        {
            await _messageService.MarkAsReadAsync(messageId);
            await Clients.All.SendAsync("MessageStatusChanged", messageId, "read");
        }

        // إرسال حالة الكتابة
        public async Task SendTypingStatus(string receiverId, bool isTyping)
        {
            var senderId = Context.User?.FindFirst("sub")?.Value;
            await Clients.Group($"user_{receiverId}").SendAsync("TypingStatusChanged", senderId, isTyping);
        }

        // تحديث حالة الاتصال للمستخدم
        public override async Task OnConnectedAsync()
        {
            var userId = Context.User?.FindFirst("sub")?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await _userService.UpdateOnlineStatusAsync(userId, true);
                await Clients.All.SendAsync("UserOnlineStatusChanged", userId, true);
            }
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception exception)
        {
            var userId = Context.User?.FindFirst("sub")?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await _userService.UpdateOnlineStatusAsync(userId, false);
                await Clients.All.SendAsync("UserOnlineStatusChanged", userId, false);
            }
            await base.OnDisconnectedAsync(exception);
        }
    }

    public class ChatMessageDto
    {
        public string Text { get; set; }
        public string SenderId { get; set; }
        public string ReceiverId { get; set; }
        public string MessageType { get; set; } = "text";
    }
}
