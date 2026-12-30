import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp

@Composable
fun BellIcon() {
    Icon(
        painter = painterResource(R.drawable.kivo_bell),
        contentDescription = "Notifications",
        modifier = Modifier.size(24.dp)
    )
}
