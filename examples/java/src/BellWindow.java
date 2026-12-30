import java.awt.image.BufferedImage;
import java.io.IOException;
import javax.imageio.ImageIO;
import javax.swing.ImageIcon;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.SwingUtilities;

/** Loads Bell from the classpath. Pass --check to verify without opening a window. */
public class BellWindow {
    public static void main(String[] args) throws IOException {
        BufferedImage bell = ImageIO.read(BellWindow.class.getResource("/png/rounded/24/bell.png"));
        if (args.length > 0 && args[0].equals("--check")) {
            System.out.printf("%dx%d alpha=%b corner=%d%n", bell.getWidth(), bell.getHeight(), bell.getColorModel().hasAlpha(), bell.getRGB(0, 0) >>> 24);
            return;
        }
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("Kivo");
            frame.add(new JLabel("Notifications", new ImageIcon(bell), JLabel.CENTER));
            frame.setSize(280, 120);
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setVisible(true);
        });
    }
}
