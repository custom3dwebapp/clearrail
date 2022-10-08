def findPanels(inputOriginal):

    #converting decimals
    input = int(inputOriginal)
    #coverting odd to even number
    input = input - input%2

    #assuming numbers of panel = 2 unless length < 78
    noOfPanel = 2

    # p1 = length of first panel, n1 = no of panels with length p1
    # p2 = length of second panel ( = p1 + 2), n2 =  no of panels with length p2
    if input < 78: #only one panel
        p1 = min(input - 2, 72)
        n1 = 1
        n2 = 0
    
    else:
        #keep increasing numbers of panel until availableLength/#panel <72
        while(int((input - noOfPanel - 1)/noOfPanel) > 72):
            noOfPanel += 1

        #with numbers of panel and updated input length find p1,p2,n1,n2
        #initially n2 is set to 0
        p1, p2, n1, n2 = findp1p2(input, noOfPanel)
        avaiLen = input - noOfPanel - 1

        #crtical case when p1 = 72, and p2 = 74-> then we may need to increase the number of panels if gap exceeds noOfpanel + 2 in
        if(p2 > 72 and avaiLen - p1*n1 > 1):
            noOfPanel += 1
            p1, p2, n1, n2 = findp1p2(input, noOfPanel)
            avaiLen = input - noOfPanel - 1

        #n2 has been zero until this point
        #adjust n1, n2 until we get the least amount of gap
        if (p2 <= 72):
            while (avaiLen - p1*n1 - p2*n2 > 1):
                n1 -= 1
                n2 += 1

    print('Length:', inputOriginal, ' Panels:', p2, '-', n2, ',', p1 , '-', n1  ) if n2>0 else print('Length:', inputOriginal, ' Panels:', p1, '-', n1 )

    return  str(inputOriginal)+ 'in :: '+ str(p2)+ '-'+ str(n2)+ ', '+ str(p1) + '-'+ str(n1) if n2>0 else str(inputOriginal)+ 'in :: '+ str(p1) + '-'+ str(n1)


def findp1p2(input, noOfPanel):
    appxPanelLen = (input - noOfPanel - 1)/noOfPanel
    appxPanelLen -= appxPanelLen%2 #panel length can only be even
    n1 = noOfPanel
    n2 = noOfPanel - n1
    p1 = int(appxPanelLen)
    p2 = p1 + 2
    return p1, p2, n1, n2


findPanels(87)