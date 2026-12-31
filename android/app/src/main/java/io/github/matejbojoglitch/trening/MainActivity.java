package io.github.matejbojoglitch.trening;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.ServerPath;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(Posodobitve.class);
        String path = Posodobitve.start(this);
        if (path != null) bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, path));
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
